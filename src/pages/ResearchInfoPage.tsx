import { Page } from '../types';
import ParticipantNav from '../components/ParticipantNav';
import { ArrowRight, Check, ArrowLeft, Shield, Clock, FileText, BrainCircuit, Sparkles } from 'lucide-react';

interface Props {
  navigate: (page: Page) => void;
}

export default function ResearchInfoPage({ navigate }: Props) {
  return (
    <div className="min-h-screen bg-[#EAF4F8] dark:bg-[#111C23] text-[#263B46] dark:text-[#EAF4F8] transition-colors duration-200 font-['Inter',sans-serif]">
      {/* Participant Navigation Header with Home button & Theme Toggle */}
      <ParticipantNav navigate={navigate} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-12 animate-fade-in-up">
        {/* Page Title */}
        <div className="mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 bg-[#D5E8EF] text-[#4D91AD] dark:bg-[#203541] dark:text-[#63B8C6] rounded-full px-3.5 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider font-['Plus_Jakarta_Sans',sans-serif] mb-3">
            <Sparkles size={13} />
            Study Overview & Instructions
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#263B46] dark:text-[#EAF4F8] mb-2 font-['Plus_Jakarta_Sans',sans-serif]">
            What You'll Need to Do
          </h1>
          <p className="text-xs sm:text-sm text-[#526E7B] dark:text-[#9BB5C4]">
            Please review the outline of the research session below before proceeding to participant consent.
          </p>
        </div>

        {/* Main Instruction Card (matches screenshot visual structure) */}
        <div className="bg-white dark:bg-[#203541] rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] p-5 sm:p-8 mb-6 shadow-xs">
          <h2 className="text-xs sm:text-sm font-bold text-[#263B46] dark:text-[#EAF4F8] mb-4 uppercase tracking-wider font-['Plus_Jakarta_Sans',sans-serif] border-b border-[#C5DCE4] dark:border-[#2D4654] pb-3">
            SESSION OVERVIEW & TASKS
          </h2>

          <div className="space-y-5 text-sm sm:text-base text-[#263B46] dark:text-[#EAF4F8] leading-relaxed">
            {/* English Description */}
            <p className="text-[#364F5D] dark:text-[#CBDDE6] leading-relaxed font-normal">
              This study involves answering a questionnaire and completing a few computer-based tasks. You will receive detailed instructions before each part begins. The questionnaire is provided in Bangla for the comfort and better understanding of the participants.
            </p>

            {/* Bangla Callout Box */}
            <div className="bg-[#EAF4F8]/80 dark:bg-[#192831] rounded-xl border border-[#C5DCE4] dark:border-[#2D4654] p-4 sm:p-5">
              <p className="text-[#263B46] dark:text-[#EAF4F8] text-sm sm:text-base leading-relaxed font-medium">
                (এই গবেষণায় আপনাকে কিছু প্রশ্নমালার উত্তর দিতে হবে এবং কম্পিউটারভিত্তিক কয়েকটি কাজ সম্পন্ন করতে হবে। প্রতিটি কাজ শুরুর আগে আপনাকে বিস্তারিত নির্দেশনা দেওয়া হবে। অংশগ্রহণকারীর সুবিধা ও প্রশ্নগুলো স্পষ্টভাবে বুঝতে পারার জন্য এই প্রশ্নমালাটি বাংলায় প্রস্তুত করা হয়েছে।)
              </p>
            </div>
          </div>

          {/* Quick summary bullet cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-[#C5DCE4] dark:border-[#2D4654]">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7FAFC] dark:bg-[#192831]/50 border border-[#C5DCE4] dark:border-[#2D4654]">
              <div className="w-8 h-8 rounded-lg bg-[#4D91AD]/10 dark:bg-[#63B8C6]/15 flex items-center justify-center text-[#4D91AD] dark:text-[#63B8C6] shrink-0 mt-0.5">
                <FileText size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#263B46] dark:text-[#EAF4F8]">1. বাংলা প্রশ্নাবলি (Questionnaire)</p>
                <p className="text-[11px] text-[#526E7B] dark:text-[#9BB5C4]">18-item reflective functioning survey in Bangla.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7FAFC] dark:bg-[#192831]/50 border border-[#C5DCE4] dark:border-[#2D4654]">
              <div className="w-8 h-8 rounded-lg bg-[#6567C9]/10 dark:bg-[#8587E1]/15 flex items-center justify-center text-[#6567C9] dark:text-[#8587E1] shrink-0 mt-0.5">
                <BrainCircuit size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#263B46] dark:text-[#EAF4F8]">2. Cognitive Tasks (৪টি ব্রেন গেম)</p>
                <p className="text-[11px] text-[#526E7B] dark:text-[#9BB5C4]">Hanoi, Corsi, Stroop, and Task Switching challenges.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            onClick={() => navigate('landing')}
            className="px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-[#526E7B] dark:text-[#9BB5C4] hover:text-[#263B46] dark:hover:text-[#EAF4F8] hover:bg-white dark:hover:bg-[#203541] border border-transparent hover:border-[#C5DCE4] dark:hover:border-[#2D4654] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Return to home</span>
          </button>

          <button
            onClick={() => navigate('consent')}
            className="px-8 sm:px-10 py-3.5 rounded-xl font-bold text-sm sm:text-base font-['Plus_Jakarta_Sans',sans-serif] bg-gradient-to-r from-[#4D91AD] to-[#63B8C6] hover:brightness-105 text-white flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Check size={18} className="stroke-[3]" />
            <span>I understand</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
