import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  apiGetPublicAdmissionsData,
  apiUploadPublicAdmissionDocument,
  apiSubmitPublicApplication,
} from '../../services/api';
import type {
  PublicAdmissionsResponse,
  AdmissionPeriodData,
  ApplicationDocument,
  ApplicationSubmissionResult,
} from '../../services/api';
import { resolvePublicTheme } from '../../components/madrasa-public/publicThemeHelper';
import { MadrasaPublicFooter } from '../../components/madrasa-public/MadrasaPublicFooter';
import { useScrollReveal } from '../../components/madrasa-public/useScrollReveal';
import {
  GraduationCap,
  FileText,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
  Send,
  X,
  Upload,
  Trash2,
  Copy,
  Printer,
  ChevronRight,
  User,
  BookOpen,
  Loader2,
  Sparkles,
} from 'lucide-react';

export const MadrasaAdmissionsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PublicAdmissionsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Application Modal & Form State
  const [selectedPeriod, setSelectedPeriod] = useState<AdmissionPeriodData | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>('MALE');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelationship, setGuardianRelationship] = useState('Father');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [address, setAddress] = useState('');
  const [appliedClassId, setAppliedClassId] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [uploadedDocs, setUploadedDocs] = useState<ApplicationDocument[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<ApplicationSubmissionResult | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Initialize smooth scroll-driven animations
  useScrollReveal([loading, data]);

  // Derive Academic Sections belonging strictly to the active madrasa (top-level hook)
  const academicSectionsList = React.useMemo(() => {
    if (!data) return [];
    if (data.availableAcademicSections && data.availableAcademicSections.length > 0) {
      return data.availableAcademicSections;
    }
    // Fallback extraction if sections were scoped through classes
    const map = new Map<string, { id: string; name: string; code?: string | null }>();
    for (const cls of data.availableClasses || []) {
      if (cls.academicSection && !map.has(cls.academicSection.id)) {
        map.set(cls.academicSection.id, {
          id: cls.academicSection.id,
          name: cls.academicSection.name,
        });
      }
    }
    return Array.from(map.values());
  }, [data]);

  // Ensure public admissions portal strictly stays in clean Light Mode
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    if (submissionResult) {
      document.body.classList.add('has-admission-receipt');
    } else {
      document.body.classList.remove('has-admission-receipt');
    }
    return () => {
      document.body.classList.remove('has-admission-receipt');
    };
  }, [submissionResult]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    apiGetPublicAdmissionsData(slug)
      .then((res) => {
        setData(res);
        // Automatically open application form if ?apply=true or #apply in URL and periods exist
        const searchParams = new URLSearchParams(window.location.search);
        const shouldAutoApply = searchParams.get('apply') === 'true' || window.location.hash === '#apply';
        if (shouldAutoApply && res.activeAdmissionPeriods?.length > 0) {
          setSelectedPeriod(res.activeAdmissionPeriods[0]);
        }
      })
      .catch((err) => {
        const msg =
          err.response?.data?.message ||
          'Admissions information is currently unavailable for this madrasa.';
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleOpenApplication = (period: AdmissionPeriodData) => {
    setSelectedPeriod(period);
    setApplicantName('');
    setDateOfBirth('');
    setGender('MALE');
    setGuardianName('');
    setGuardianRelationship('Father');
    setGuardianPhone('');
    setGuardianEmail('');
    setAddress('');
    setAppliedClassId('');
    setPreviousSchool('');
    setUploadedDocs([]);
    setConsentAgreed(false);
    setFormError(null);
    setSubmissionResult(null);
  };

  const handleDocumentUpload = async (file: File) => {
    if (!slug) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Supporting document must be smaller than 5 MB.');
      return;
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setFormError('Allowed document formats: PDF, JPG, PNG, WebP.');
      return;
    }

    setUploadingDoc(true);
    setFormError(null);
    try {
      const doc = await apiUploadPublicAdmissionDocument(slug, file);
      setUploadedDocs((prev) => [...prev, doc]);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleRemoveDoc = (index: number) => {
    setUploadedDocs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !selectedPeriod) return;

    // Client-side validation
    if (!applicantName.trim()) {
      setFormError('Please enter the applicant full name.');
      return;
    }
    if (!dateOfBirth) {
      setFormError('Please select applicant date of birth.');
      return;
    }
    if (!guardianName.trim()) {
      setFormError('Please enter parent / legal guardian name.');
      return;
    }
    if (!guardianPhone.trim()) {
      setFormError('Please enter a valid guardian contact phone number.');
      return;
    }
    if (!guardianEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail.trim())) {
      setFormError('Please enter a valid parent/guardian email address. Application updates are sent strictly by email.');
      return;
    }
    if (!address.trim()) {
      setFormError('Please enter your home address.');
      return;
    }
    if (!consentAgreed) {
      setFormError('Please review and check the declaration and consent before submitting.');
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const result = await apiSubmitPublicApplication(slug, {
        admissionPeriodId: selectedPeriod.id,
        applicantName: applicantName.trim(),
        dateOfBirth,
        gender,
        guardianName: guardianName.trim(),
        guardianRelationship: guardianRelationship.trim(),
        guardianPhone: guardianPhone.trim(),
        guardianEmail: guardianEmail.trim() || null,
        address: address.trim(),
        appliedSectionId: appliedClassId || null,
        appliedClassId: appliedClassId || null,
        previousSchool: previousSchool.trim() || null,
        documents: uploadedDocs,
      });

      setSubmissionResult(result);
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
          'Failed to submit admission application. Please check your inputs and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReference = () => {
    if (submissionResult?.applicationNo) {
      navigator.clipboard.writeText(submissionResult.applicationNo);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="w-10 h-10 border-4 border-[#136F4A] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-[#334155] text-sm font-medium">Loading admissions portal...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A] mb-2">Admissions Unavailable</h2>
          <p className="text-[#334155] text-sm mb-6 leading-relaxed">
            {error || 'This admissions portal is not currently accessible.'}
          </p>
          <Link
            to={slug ? `/madrasa/${slug}` : '/'}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#136F4A] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#0F5132] transition-colors"
          >
            Return to Madrasa Portal
          </Link>
        </div>
      </div>
    );
  }

  const {
    madrasa,
    activeAdmissionPeriods = [],
  } = data;
  const theme = resolvePublicTheme(data.theme);
  const primaryColor = theme.primaryBtnBg || '#136F4A';
  const effectiveHeroImage = data.heroImageUrl || '/assest/images/bg.login.png';

  return (
    <div
      className="min-h-screen flex flex-col font-sans"
      style={{
        backgroundColor: theme.pageBg || '#FFFFFF',
        color: theme.bodyTextColor || '#334155',
      }}
    >
      {/* Navigation Header */}
      <header
        className={`sticky top-0 z-30 transition-all border-b border-slate-200 bg-white/95 backdrop-blur-md print:hidden ${
          submissionResult ? 'hidden print:hidden' : ''
        }`}
      >
        {/* Micro theme accent bar */}
        <div className="h-0.5" style={{ backgroundColor: primaryColor }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
          <Link
            to={`/madrasa/${slug}`}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm font-semibold text-[#0F172A] hover:text-[#136F4A] transition-colors px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/50 min-w-0 flex-1 sm:flex-initial"
          >
            <ArrowLeft className="w-4 h-4 shrink-0 text-[#136F4A]" />
            <span className="truncate">Return to {madrasa.name}</span>
          </Link>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {madrasa.logoUrl ? (
              <img
                src={madrasa.logoUrl}
                alt={madrasa.name}
                className="w-10 h-10 object-contain rounded-xl border border-slate-200 bg-white p-0.5 hidden sm:block shrink-0"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs hidden sm:flex text-white border border-slate-200 shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                {madrasa.initials || madrasa.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#136F4A] border border-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#136F4A]" />
              <span className="hidden xs:inline sm:inline">Official Admissions Desk</span>
              <span className="xs:hidden sm:hidden">Admissions</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner with Clean Navy Contrast Scrim */}
      <section
        className={`relative overflow-hidden text-white py-16 sm:py-24 admissions-hero-banner print:hidden ${
          submissionResult ? 'print:hidden' : ''
        }`}
        style={{
          backgroundColor: theme.heroOverlay || '#0F172A',
        }}
      >
        {/* Background Hero Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
          style={{ backgroundImage: `url(${effectiveHeroImage})` }}
        />

        {/* Clean Navy Scrim Overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.90) 100%)`,
          }}
        />

        {/* Subtle Diamond Pattern Blend */}
        <div
          className="absolute inset-0 bg-islamic-diamond-pattern pointer-events-none opacity-5"
          aria-hidden="true"
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="scroll-reveal-text inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold uppercase tracking-wider mb-5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Official Student Enrollment</span>
          </div>

          <h1
            className="scroll-reveal-text delay-100 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 text-white"
          >
            Admissions at {madrasa.name}
          </h1>

          <p className="scroll-reveal-text delay-200 text-slate-200 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-8">
            {data.heroSubtitle ||
              'Welcome to our online enrollment portal. Review currently open intake cycles, eligibility standards, and submit your admission application below.'}
          </p>

          {activeAdmissionPeriods.length > 0 && (
            <div className="scroll-reveal-text delay-300 flex justify-center">
              <button
                type="button"
                onClick={() => handleOpenApplication(activeAdmissionPeriods[0])}
                className="inline-flex items-center space-x-2.5 px-7 py-3.5 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider text-white bg-[#136F4A] hover:bg-[#0F5132] transition-all cursor-pointer shadow-xs"
              >
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                <span>Apply for Open Intake</span>
                <ChevronRight className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className={`flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 ${submissionResult ? 'print:hidden' : ''}`}>
        {/* Active Intake Cycles */}
        <section className="w-full max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <span className="scroll-reveal-text inline-block text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#136F4A] border border-emerald-100">
              Open Admissions
            </span>
            <h2
              className="scroll-reveal-text delay-100 text-2xl sm:text-3xl font-bold tracking-tight mt-2.5 mb-2 text-[#0F172A]"
            >
              Active Intake Cycles
            </h2>
            <p className="scroll-reveal-text delay-200 text-xs sm:text-sm text-[#475569] leading-relaxed">
              Currently open admission periods accepting online candidate applications.
            </p>
            <div
              className="w-12 h-0.5 mx-auto rounded-full mt-3 bg-[#136F4A]"
            />
          </div>

          {activeAdmissionPeriods.length > 0 ? (
            <div className="flex flex-col items-center justify-center gap-6">
              {activeAdmissionPeriods.map((period, index) => {
                const isSingle = activeAdmissionPeriods.length === 1;
                const isOdd = index % 2 === 0;
                const motionClass = isSingle
                  ? 'scroll-reveal-pinned-card-center'
                  : isOdd
                  ? 'scroll-reveal-pinned-card-left'
                  : 'scroll-reveal-pinned-card-right';

                return (
                  <div
                    key={period.id}
                    className={`${motionClass} delay-${Math.min(index * 100 + 100, 400)} w-full max-w-[460px] bg-white rounded-2xl p-7 border border-slate-200 hover:border-emerald-200 transition-all flex flex-col justify-between relative group shadow-xs hover:shadow-md`}
                  >
                    {/* Minimalist Pinned Card Clasp Cue */}
                    <div className="pinned-card-cue" aria-hidden="true" />

                    <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 text-[#0F172A] rounded-md border border-slate-200">
                        {period.code}
                      </span>
                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#136F4A] border border-emerald-100">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4A]" />
                        <span>Accepting Applications</span>
                      </span>
                    </div>

                    <h3
                      className="text-lg sm:text-xl font-bold mb-1.5 text-[#0F172A]"
                    >
                      {period.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#136F4A] mb-4">
                      Academic Year: {period.academicYear}
                    </p>

                    <div className="space-y-2 text-xs text-[#334155] mb-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[#475569]">Application Window:</span>
                        <span className="font-bold text-[#0F172A]">
                          {new Date(period.startDate).toLocaleDateString()} – {new Date(period.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      {period.capacity && (
                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-200">
                          <span className="text-[#475569]">Intake Capacity:</span>
                          <span className="font-bold text-[#136F4A]">{period.capacity} Students</span>
                        </div>
                      )}
                    </div>

                    {period.instructions && (
                      <p className="text-xs text-[#475569] leading-relaxed mb-5">
                        {period.instructions}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleOpenApplication(period)}
                      className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#136F4A] hover:bg-[#0F5132] text-white transition-all cursor-pointer shadow-xs"
                    >
                      <FileText className="w-4 h-4 text-white" />
                      <span>Apply Now</span>
                      <ChevronRight className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          ) : (
            <div className="scroll-reveal-card w-full max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-[#136F4A]">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-1">No Open Admissions Currently</h3>
              <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto mb-4">
                The madrasa is not accepting online intake applications at this moment. Please check back later or contact the administration directly.
              </p>
            </div>
          )}
        </section>

        {/* General Application Requirements */}
        <section className="scroll-reveal-frame-expand bg-white rounded-2xl border border-slate-200 p-7 sm:p-9">
          <div className="flex items-center space-x-2.5 text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-3">
            <BookOpen className="w-4 h-4 text-[#136F4A]" />
            <span>Admissions Guidance</span>
          </div>
          <h2
            className="text-xl sm:text-2xl font-bold mb-5 tracking-tight text-[#0F172A]"
          >
            General Enrollment Guidelines
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#334155] leading-relaxed">
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Parent / legal guardian must accompany the applicant during in-person verification.</span>
            </div>
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Valid identification documentation (birth certificate, previous school records if applicable).</span>
            </div>
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Basic interview and oral assessment for class assignment and baseline readiness.</span>
            </div>
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Commitment to institutional code of conduct and attendance discipline.</span>
            </div>
          </div>
        </section>

        {/* Admissions Desk Contact */}
        <section className="scroll-reveal-card bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Have Questions About Enrollment?</h3>
            <p className="text-xs text-[#475569] mt-0.5">Reach out to our admissions inquiry team directly.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {madrasa.contactPhone && (
              <a
                href={`tel:${madrasa.contactPhone}`}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200 text-[#136F4A] hover:bg-white hover:border-[#136F4A] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#136F4A]" />
                <span>{madrasa.contactPhone}</span>
              </a>
            )}
            {madrasa.contactEmail && (
              <a
                href={`mailto:${madrasa.contactEmail}`}
                className="inline-flex items-center space-x-2 max-w-full px-4 py-2 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200 text-[#136F4A] hover:bg-white hover:border-[#136F4A] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#136F4A]" />
                <span className="break-all">{madrasa.contactEmail}</span>
              </a>
            )}
          </div>
        </section>
      </main>

      {/* Online Application Modal Form & Confirmation Receipt */}
      {selectedPeriod && (
        <div
          className={`fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto ${
            submissionResult ? 'print-receipt-overlay' : ''
          }`}
        >
          <div
            className={`bg-white rounded-3xl border border-slate-200 ${
              submissionResult ? 'max-w-2xl print-receipt-modal' : 'max-w-2xl'
            } w-full my-8 p-6 sm:p-8 flex flex-col max-h-[90vh]`}
          >
            {/* Modal Header */}
            {!submissionResult ? (
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 shrink-0">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-[#136F4A]">
                    {selectedPeriod.code} • {selectedPeriod.academicYear}
                  </span>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-1">
                    Online Admission Application
                  </h3>
                  <p className="text-xs text-[#475569]">{selectedPeriod.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPeriod(null)}
                  className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0 screen-only-controls print:hidden">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-emerald-200 bg-emerald-50 text-[#136F4A]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4A]" />
                    <span>Application Registered</span>
                  </span>
                  <span className="text-xs text-[#475569] font-medium hidden sm:inline">Official Confirmation Receipt Ready</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPeriod(null)}
                  className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                  title="Close receipt"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Modal Content / Submission Success */}
            <div className={`flex-1 overflow-y-auto ${submissionResult ? 'py-2 print:p-0 print:overflow-visible' : 'py-4 space-y-6'}`}>
              {submissionResult ? (
                /* Professional Admission Confirmation Receipt */
                <div className="space-y-4">
                  <div className="print-receipt-document bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-4 text-left text-slate-800">
                    {/* Header: Institutional Logo, Name, and Title */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-200">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={madrasa.logoUrl || '/assets/logo/website.logo.png'}
                          alt={madrasa.name}
                          className="h-14 w-auto max-w-[85px] object-contain rounded-lg border border-slate-200 bg-white p-0.5 shrink-0"
                          onError={(e) => {
                            const target = e.currentTarget as HTMLImageElement;
                            if (!target.src.includes('website.logo.png')) {
                              target.src = '/assets/logo/website.logo.png';
                            }
                          }}
                        />
                        <div>
                          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight leading-snug">
                            {submissionResult.madrasaName || madrasa.name}
                          </h2>
                          <div className="text-xs font-bold tracking-wider uppercase mt-0.5 text-[#136F4A]">
                            ONLINE ADMISSION CONFIRMATION
                          </div>
                          <p className="text-[11px] text-[#475569] mt-0.5">
                            Academic Year: <span className="font-semibold text-slate-700">{submissionResult.academicYear}</span> • Intake: <span className="font-semibold text-slate-700">{submissionResult.intakeName}</span>
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-200 bg-emerald-50 text-[#136F4A] uppercase tracking-wide">
                          <CheckCircle2 className="w-3 h-3 text-[#136F4A]" />
                          <span>Registered</span>
                        </span>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">Official Receipt</div>
                      </div>
                    </div>

                    {/* Accent Divider */}
                    <div className="h-0.5 rounded-full bg-[#136F4A]" />

                    {/* Application Reference Number Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="space-y-0.5 text-center sm:text-left">
                        <span className="text-[10px] font-bold uppercase tracking-wider block text-[#475569]">
                          Application Reference Number
                        </span>
                        <div className="flex items-center justify-center sm:justify-start space-x-3">
                          <span className="text-2xl sm:text-3xl font-mono font-black text-[#0F172A] tracking-wider">
                            {submissionResult.applicationNo}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#475569]">
                          Please retain this reference number for all status inquiries and institutional correspondence.
                        </p>
                      </div>

                      {/* Screen-Only Copy Button */}
                      <div className="screen-only-controls print:hidden shrink-0">
                        <button
                          type="button"
                          onClick={handleCopyReference}
                          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#136F4A] hover:bg-[#0F5132] transition-colors cursor-pointer shadow-xs"
                          title="Copy reference number"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedRef ? 'Copied!' : 'Copy Reference'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Application Dossier (2-Column Grid) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Box 1: Applicant Details */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <div className="text-[10px] font-bold text-[#475569] uppercase tracking-wider border-b border-slate-200 pb-1 flex items-center justify-between">
                          <span>Applicant Details</span>
                          <User className="w-3 h-3 text-slate-400" />
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Applicant Name:</span>
                            <span className="font-bold text-[#0F172A] text-right min-w-0 break-words">{submissionResult.applicantName}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Academic Section:</span>
                            <span className="font-semibold text-slate-800 text-right min-w-0 break-words">{submissionResult.appliedClassName || 'General Admission / Baseline'}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Intake Cycle:</span>
                            <span className="font-medium text-slate-800 text-right min-w-0 break-words">{submissionResult.intakeName}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Academic Year:</span>
                            <span className="font-medium text-slate-800 text-right min-w-0 break-words">{submissionResult.academicYear}</span>
                          </div>
                        </div>
                      </div>

                      {/* Box 2: Guardian & Submission Details */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <div className="text-[10px] font-bold text-[#475569] uppercase tracking-wider border-b border-slate-200 pb-1 flex items-center justify-between">
                          <span>Guardian & Submission</span>
                          <ShieldCheck className="w-3 h-3 text-slate-400" />
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Parent / Guardian:</span>
                            <span className="font-medium text-slate-800 text-right min-w-0 break-words">{guardianName || '—'}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Contact Phone:</span>
                            <span className="font-medium text-slate-800 text-right min-w-0 break-words">{guardianPhone || '—'}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Registered Email:</span>
                            <span className="font-medium text-slate-800 text-right truncate max-w-[160px]">{guardianEmail || '—'}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#475569] shrink-0">Submitted On:</span>
                            <span className="font-medium text-slate-800 text-right">
                              {new Date(submissionResult.submittedAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Strict Email Notice Box */}
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start space-x-2.5 text-xs text-slate-700">
                      <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#136F4A]" />
                      <div className="space-y-0.5 leading-relaxed min-w-0">
                        <p className="font-semibold text-[#0F172A]">
                          Admission decisions and status updates are communicated strictly via email.
                        </p>
                        <p className="text-[11px] text-[#475569]">
                          An official acknowledgment has been dispatched to <strong className="break-all">{guardianEmail}</strong>. Please check your inbox and spam folder for interview schedules and admission decisions. Present this confirmation receipt during document verification.
                        </p>
                      </div>
                    </div>

                    {/* Official Institutional Footer */}
                    <div className="pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] text-[#475569]">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 justify-center sm:justify-start">
                        {madrasa.contactPhone && (
                          <span className="inline-flex items-center space-x-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{madrasa.contactPhone}</span>
                          </span>
                        )}
                        {madrasa.contactEmail && (
                          <span className="inline-flex items-center space-x-1">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{madrasa.contactEmail}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 text-center sm:text-right">
                        Official Electronic Confirmation • Page 1 of 1
                      </div>
                    </div>
                  </div>

                  {/* Actions (Screen Only) */}
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2 screen-only-controls print:hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-[#136F4A] hover:bg-[#0F5132] transition-colors cursor-pointer shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Confirmation</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPeriod(null)}
                      className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-full text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <span>Close</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Application Form */
                <form id="public-admissions-form" onSubmit={handleSubmitApplication} className="space-y-6">
                  {formError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Section 1: Applicant Information */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-[#0F172A] flex items-center space-x-1.5">
                      <User className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>Applicant Information</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="e.g. Mohammed Ahmed Farhan"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Date of Birth *
                        </label>
                        <input
                          type="date"
                          required
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Gender *
                        </label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value as 'MALE' | 'FEMALE')}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A] bg-white text-slate-900"
                        >
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Parent / Legal Guardian Details */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase text-[#0F172A] flex items-center space-x-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>Parent / Legal Guardian Details</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Guardian Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={guardianName}
                          onChange={(e) => setGuardianName(e.target.value)}
                          placeholder="e.g. Ahmed Farhan"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Relationship *
                        </label>
                        <select
                          value={guardianRelationship}
                          onChange={(e) => setGuardianRelationship(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A] bg-white text-slate-900"
                        >
                          <option value="Father">Father</option>
                          <option value="Mother">Mother</option>
                          <option value="Legal Guardian">Legal Guardian</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Contact Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={guardianPhone}
                          onChange={(e) => setGuardianPhone(e.target.value)}
                          placeholder="e.g. +94 77 123 4567"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Parent/Guardian Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={guardianEmail}
                          onChange={(e) => setGuardianEmail(e.target.value)}
                          placeholder="e.g. parent@example.com"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                        <p className="text-[10px] text-[#475569] mt-1">
                          Important: Application confirmations & status updates are sent strictly by email.
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Home Address *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Street address, city, postal code"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Academic Preference */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase text-[#0F172A] flex items-center space-x-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>Academic Preference</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Requested Academic Section
                        </label>
                        <select
                          value={appliedClassId}
                          onChange={(e) => setAppliedClassId(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A] bg-white text-slate-900"
                        >
                          <option value="">-- Let Institution Determine --</option>
                          {academicSectionsList.map((sec) => (
                            <option key={sec.id} value={sec.id}>
                              {sec.name} {sec.code ? `(${sec.code})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Previous School / Madrasa (If Any)
                        </label>
                        <input
                          type="text"
                          value={previousSchool}
                          onChange={(e) => setPreviousSchool(e.target.value)}
                          placeholder="e.g. Al-Hikmah Primary School"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#136F4A] focus:border-[#136F4A]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Supporting Documents Upload */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h4 className="text-xs font-bold uppercase text-[#0F172A] flex items-center space-x-1.5">
                        <Upload className="w-3.5 h-3.5 text-[#136F4A]" />
                        <span>Supporting Documents</span>
                      </h4>
                      <span className="text-[11px] text-slate-400">PDF, JPG, PNG (Max 5MB)</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center space-x-3">
                        <label className="cursor-pointer inline-flex items-center space-x-2 px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A]">
                          {uploadingDoc ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#136F4A]" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-[#136F4A]" />
                          )}
                          <span>{uploadingDoc ? 'Uploading...' : 'Attach Document'}</span>
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,image/webp"
                            className="hidden"
                            disabled={uploadingDoc}
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleDocumentUpload(e.target.files[0]);
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-[#475569]">
                          e.g. Birth Certificate, previous school report.
                        </span>
                      </div>

                      {uploadedDocs.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-slate-200">
                          {uploadedDocs.map((doc, idx) => (
                            <div
                              key={doc.fileId || idx}
                              className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                            >
                              <div className="flex items-center space-x-2 min-w-0 flex-1">
                                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate font-medium">{doc.name}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveDoc(idx)}
                                className="text-slate-400 hover:text-rose-600 p-1 shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 5: Declaration & Privacy Consent */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase text-[#0F172A] flex items-center space-x-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>Declaration & Privacy Consent</span>
                    </h4>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <label className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          checked={consentAgreed}
                          onChange={(e) => setConsentAgreed(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 w-4 h-4 shrink-0"
                          style={{ accentColor: primaryColor }}
                        />
                        <span className="text-xs text-[#334155] leading-relaxed">
                          I hereby declare that all information and supporting documents provided in this application are authentic, true, and complete. I authorize <strong>{madrasa.name}</strong> to process these details for admission consideration and agree to receive application notifications and decisions via email.
                        </span>
                      </label>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer */}
            {!submissionResult && (
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedPeriod(null)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="public-admissions-form"
                  disabled={submitting || uploadingDoc}
                  className="bg-[#136F4A] hover:bg-[#0F5132] inline-flex items-center space-x-2 px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 text-white" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Institutional Footer (Strictly Hidden During Receipt Print) */}
      <div className={`print:hidden ${submissionResult ? 'hidden print:hidden' : ''}`}>
        <MadrasaPublicFooter
          slug={slug!}
          madrasaName={madrasa.name}
          logoUrl={madrasa.logoUrl}
          initials={madrasa.initials}
          theme={theme}
        />
      </div>
    </div>
  );
};

export default MadrasaAdmissionsPage;
