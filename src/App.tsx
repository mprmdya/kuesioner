import { useEffect, useRef, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { ConsentStep } from './components/ConsentStep';
import { ProgressHeader } from './components/ProgressHeader';
import { Section1Demographics } from './components/Section1Demographics';
import { Section4OpenEnded } from './components/Section4OpenEnded';
import { SectionLikert } from './components/SectionLikert';
import { ThankYouState } from './components/ThankYouState';
import {
  SECTION_2_DIMENSIONS,
  SECTION_2_QUESTION_IDS,
  SECTION_3_DIMENSIONS,
  SECTION_3_QUESTION_IDS,
} from './data/questions';
import { getGasEndpointUrl, submitSurveyToGas } from './services/submitSurvey';
import type {
  ConsentState,
  GoogleAuthUser,
  LikertQuestionId,
  LikertScore,
  SubmissionRecord,
  SurveyFormState,
  ValidationErrors,
} from './types/survey';
import { getGoogleClientId } from './utils/googleAuth';
import { getSubmissionRecord, markAsSubmitted } from './utils/submissionLock';
import {
  buildSurveyPayload,
  validateAllForSubmit,
  validateConsent,
  validateSection1,
  validateSection2,
  validateSection3,
} from './utils/validation';

type Step = 0 | 1 | 2 | 3 | 4;

const INITIAL_CONSENT: ConsentState = {
  isActiveStudent: false,
  usedWifiLastMonth: false,
  agreesToParticipate: false,
};

const INITIAL_FORM: SurveyFormState = {
  Nama_Inisial: '',
  NIM: '',
  prodi: '',
  semester: '',
  Area_Akses: '',
  Perangkat: '',
  Durasi: '',
  answers: {},
  Kendala_Terbuka: '',
  Saran_Sistem: '',
};

function scrollToFirstError(errors: ValidationErrors, prefix: 'field-' | 'question-'): void {
  const firstKey = Object.keys(errors)[0];
  if (!firstKey) return;
  const el =
    document.getElementById(`${prefix}${firstKey}`) ||
    document.getElementById(`field-${firstKey}`) ||
    document.getElementById(`question-${firstKey}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

export function App() {
  const [existingRecord] = useState<SubmissionRecord | null>(() =>
    getSubmissionRecord()
  );
  const [submittedRecord, setSubmittedRecord] = useState<SubmissionRecord | null>(
    existingRecord
  );
  const [isReturningVisitor] = useState<boolean>(() => existingRecord !== null);

  const [step, setStep] = useState<Step>(0);
  const [googleUser, setGoogleUser] = useState<GoogleAuthUser | null>(null);
  const [consent, setConsent] = useState<ConsentState>(INITIAL_CONSENT);
  const [form, setForm] = useState<SurveyFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Guard sinkron untuk mencegah double-click submit sebelum React re-render
  const submitLockRef = useRef(false);

  const endpointUrl = getGasEndpointUrl();
  const hasEndpointConfigured = endpointUrl.length > 0;
  const googleClientId = getGoogleClientId();
  const hasGoogleClientId = googleClientId.length > 0;

  useEffect(() => {
    AOS.init({
      duration: 650,
      once: true,
      offset: 60,
      easing: 'ease-out-cubic',
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const raf = requestAnimationFrame(() => {
      AOS.refreshHard();
    });
    return () => cancelAnimationFrame(raf);
  }, [step, submittedRecord]);

  const handleGoogleLogin = (user: GoogleAuthUser) => {
    setGoogleUser(user);
    setForm((prev) => ({
      ...prev,
      Nama_Inisial: prev.Nama_Inisial.trim() ? prev.Nama_Inisial : user.name,
    }));
    setErrors((prev) => {
      if (!prev.googleAuth) return prev;
      const next = { ...prev };
      delete next.googleAuth;
      return next;
    });
  };

  const handleGoogleLogout = () => {
    window.google?.accounts?.id?.disableAutoSelect();
    setGoogleUser(null);
  };

  const handleConsentChange = (field: keyof ConsentState, value: boolean) => {
    setConsent((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleStartSurvey = () => {
    const consentErrors = validateConsent(consent, googleUser);
    if (Object.keys(consentErrors).length > 0) {
      setErrors(consentErrors);
      return;
    }
    setErrors({});
    setStep(1);
  };

  const handleUpdateField = <K extends keyof SurveyFormState>(
    field: K,
    value: SurveyFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSelectLikert = (id: LikertQuestionId, score: LikertScore) => {
    setForm((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [id]: score,
      },
    }));
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleNextFromSection1 = () => {
    const sec1Errors = validateSection1(form);
    if (Object.keys(sec1Errors).length > 0) {
      setErrors(sec1Errors);
      scrollToFirstError(sec1Errors, 'field-');
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleNextFromSection2 = () => {
    const sec2Errors = validateSection2(form);
    if (Object.keys(sec2Errors).length > 0) {
      setErrors(sec2Errors);
      scrollToFirstError(sec2Errors, 'question-');
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleNextFromSection3 = () => {
    const sec3Errors = validateSection3(form);
    if (Object.keys(sec3Errors).length > 0) {
      setErrors(sec3Errors);
      scrollToFirstError(sec3Errors, 'question-');
      return;
    }
    setErrors({});
    setStep(4);
  };

  const handleSubmit = async (useDemoMode = false) => {
    if (submitLockRef.current || isSubmitting) return;

    const allErrors = validateAllForSubmit(form, googleUser);
    if (Object.keys(allErrors).length > 0 || !googleUser) {
      setErrors(allErrors);
      setSubmitError(
        'Masih terdapat kolom wajib, autentikasi Google, atau butir pertanyaan yang belum terisi. Silakan periksa kembali.'
      );
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = buildSurveyPayload(form, googleUser);
      let submittedAt = new Date().toISOString();

      if (useDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      } else {
        const res = await submitSurveyToGas(payload, endpointUrl);
        if (res.timestamp) {
          submittedAt = res.timestamp;
        }
      }

      const record: SubmissionRecord = {
        submittedAt,
        referenceId: `WF-${Date.now().toString(36).toUpperCase()}`,
        mode: useDemoMode ? 'demo' : 'live',
      };

      markAsSubmitted(record);
      setSubmittedRecord(record);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi gangguan jaringan saat mengirim data. Silakan coba lagi.';
      setSubmitError(message);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Academic Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/tsu.png"
              alt="Logo Kampus"
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                Survei Kualitas WiFi Kampus
              </p>
              <p className="truncate text-[11px] text-slate-500">
                Penelitian Kualitas Wifi Kampus
              </p>
            </div>
          </div>
          <span className="hidden shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 sm:inline-block">
            {googleUser ? googleUser.email : 'Login Google Wajib'}
          </span>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        {submittedRecord ? (
          <ThankYouState
            record={submittedRecord}
            isReturningVisitor={isReturningVisitor}
          />
        ) : (
          <>
            {step !== 0 && <ProgressHeader currentStep={step} />}

            {step === 0 && (
              <ConsentStep
                consent={consent}
                errors={errors}
                googleUser={googleUser}
                googleClientId={googleClientId}
                onGoogleLogin={handleGoogleLogin}
                onGoogleLogout={handleGoogleLogout}
                onChange={handleConsentChange}
                onStart={handleStartSurvey}
              />
            )}

            {step === 1 && (
              <Section1Demographics
                form={form}
                errors={errors}
                googleUser={googleUser}
                onUpdateField={handleUpdateField}
                onBack={() => setStep(0)}
                onNext={handleNextFromSection1}
              />
            )}

            {step === 2 && (
              <SectionLikert
                title="Bagian 2: Penilaian Teknis Jaringan"
                description="Berikan penilaian objektif Anda berdasarkan pengalaman menggunakan WiFi kampus dalam 1 bulan terakhir."
                dimensions={SECTION_2_DIMENSIONS}
                questionIds={SECTION_2_QUESTION_IDS}
                answers={form.answers}
                errors={errors}
                nextLabel="Lanjut ke Bagian 3"
                onSelectAnswer={handleSelectLikert}
                onBack={() => setStep(1)}
                onNext={handleNextFromSection2}
              />
            )}

            {step === 3 && (
              <SectionLikert
                title="Bagian 3: Sistem Akses Password & Kepuasan"
                description="Evaluasi kemudahan akses Shared Password (tanpa Captive Portal) serta tingkat kepuasan keseluruhan Anda."
                dimensions={SECTION_3_DIMENSIONS}
                questionIds={SECTION_3_QUESTION_IDS}
                answers={form.answers}
                errors={errors}
                nextLabel="Lanjut ke Bagian 4"
                onSelectAnswer={handleSelectLikert}
                onBack={() => setStep(2)}
                onNext={handleNextFromSection3}
              />
            )}

            {step === 4 && (
              <Section4OpenEnded
                form={form}
                googleUser={googleUser}
                isSubmitting={isSubmitting}
                submitError={submitError}
                hasEndpointConfigured={hasEndpointConfigured}
                hasGoogleClientId={hasGoogleClientId}
                onUpdateField={handleUpdateField}
                onBack={() => setStep(3)}
                onSubmit={handleSubmit}
              />
            )}
          </>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-8 pt-2 text-center text-xs text-slate-400 sm:px-6">
        <p>
          Kuesioner Untuk Penelitian Kualitas Layanan Jaringan WiFi Kampus
          Seberapa Puas Mahasiswa Terkait Kualitas Internet Kampus
        </p>
      </footer>
    </div>
  );
}

export default App;
