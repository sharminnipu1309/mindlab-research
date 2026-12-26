import { useState, useEffect } from 'react';
import { Page } from '../../types';
import AdminLayout from '../../components/AdminLayout';
import * as XLSX from 'xlsx';
import {
  fetchQuestionnaireAnalysisData,
  QuestionnaireAnalysisRecord,
  QuestionnaireAnalysisStats,
} from '../../services/adminService';
import {
  QUESTIONNAIRE_OPTIONS,
  QUESTIONNAIRE_SECTIONS,
} from '../../data/questionnaireData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import {
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Calendar,
  Layers,
  ChevronRight,
  X,
  Sparkles,
  BarChart3,
  HelpCircle,
  Eye,
  RefreshCw,
  Download,
  Check,
  FileSpreadsheet,
  ArrowUpDown,
} from 'lucide-react';

interface Props {
  navigate: (page: Page) => void;
  onLogout: () => void;
  currentPage: Page;
}

export default function QuestionnaireAnalysis({ navigate, onLogout, currentPage }: Props) {
  const [records, setRecords] = useState<QuestionnaireAnalysisRecord[]>([]);
  const [stats, setStats] = useState<QuestionnaireAnalysisStats>({
    totalSubmissions: 0,
    realSubmissions: 0,
    testSubmissions: 0,
    completedSubmissions: 0,
    avgTotalScore: null,
    avgSectionA: null,
    avgSectionB: null,
    avgSectionC: null,
    avgSectionD: null,
  });
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Real' | 'Test'>('All');
  const [completionFilter, setCompletionFilter] = useState<'All' | 'Complete' | 'Incomplete'>('All');
  const [selectedRecord, setSelectedRecord] = useState<QuestionnaireAnalysisRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchQuestionnaireAnalysisData();
      setRecords(res.records);
      setStats(res.stats);
      setIsLive(res.isLive);
      // Auto-select first participant if none selected
      if (res.records.length > 0 && !selectedRecord) {
        setSelectedRecord(res.records[0]);
      }
    } catch (err) {
      console.warn('Failed to load questionnaire analysis data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter records
  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.participantCode.toLowerCase().includes(search.toLowerCase()) ||
      r.participantName.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Real' && !r.isTest) ||
      (statusFilter === 'Test' && r.isTest);
    const isComplete = Object.keys(r.qAnswers).length === 18;
    const matchCompletion =
      completionFilter === 'All' ||
      (completionFilter === 'Complete' && isComplete) ||
      (completionFilter === 'Incomplete' && !isComplete);
    return matchSearch && matchStatus && matchCompletion;
  });

  // Chart 1: Participant Total Score Comparison
  const scoreComparisonData = records.map((r) => ({
    participant: r.participantCode,
    totalScore: r.totalScore,
    isTest: r.isTest,
    name: r.participantName,
  }));

  // Chart 2: Section Averages (Real Participants vs Max Potential)
  const sectionBreakdownData = [
    {
      section: 'ক (Self)',
      realAverage: stats.avgSectionA ?? 0,
      maxPossible: 35,
    },
    {
      section: 'খ (Others)',
      realAverage: stats.avgSectionB ?? 0,
      maxPossible: 15,
    },
    {
      section: 'গ (Perspective)',
      realAverage: stats.avgSectionC ?? 0,
      maxPossible: 15,
    },
    {
      section: 'ঘ (Problem Solving)',
      realAverage: stats.avgSectionD ?? 0,
      maxPossible: 25,
    },
  ];

  // Helper to format date
  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  // Export handlers
  const exportData = (format: 'csv' | 'xlsx') => {
    const exportRows = filteredRecords.map((r) => {
      const row: Record<string, any> = {
        participant_code: r.participantCode,
        participant_name: r.participantName,
        classification: r.isTest ? 'TEST / CALIBRATION' : 'GENUINE RESEARCH',
        age: r.age ?? '',
        gender: r.gender ?? '',
        adhd_diagnosis: r.adhdDiagnosis ?? '',
        email: r.email ?? '',
        submitted_at: r.submittedAt,
        total_score: r.totalScore,
        section_a_score: r.sectionAScore,
        section_b_score: r.sectionBScore,
        section_c_score: r.sectionCScore,
        section_d_score: r.sectionDScore,
      };
      for (let i = 1; i <= 18; i++) {
        row[`q${i}`] = r.qAnswers[i] ?? '';
      }
      return row;
    });

    const filename = `mindlab_bengali_questionnaire_analysis_${new Date().toISOString().split('T')[0]}`;

    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportRows);
      XLSX.utils.book_append_sheet(wb, ws, 'Questionnaire_Responses');
      XLSX.writeFile(wb, `${filename}.xlsx`);
    } else {
      const ws = XLSX.utils.json_to_sheet(exportRows);
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const exportSingleParticipant = (p: QuestionnaireAnalysisRecord) => {
    const data = {
      participant_code: p.participantCode,
      name: p.participantName,
      classification: p.isTest ? 'TEST RECORD' : 'GENUINE RESEARCH',
      age: p.age,
      gender: p.gender,
      adhd_diagnosis: p.adhdDiagnosis,
      email: p.email,
      submitted_at: p.submittedAt,
      scores: {
        total_score: p.totalScore,
        section_a_score: p.sectionAScore,
        section_b_score: p.sectionBScore,
        section_c_score: p.sectionCScore,
        section_d_score: p.sectionDScore,
      },
      answers_18_items: p.qAnswers,
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${p.participantCode}_questionnaire_report.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminLayout
      currentPage={currentPage}
      navigate={navigate}
      onLogout={onLogout}
      pageTitle="Bengali Mentalization Questionnaire Analysis"
      breadcrumb="Analysis / Questionnaire Analysis"
    >
      {/* Top Banner & Control Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#263B46] dark:text-[#EAF4F8] font-['Plus_Jakarta_Sans',sans-serif]">
              Bengali Mentalization Questionnaire Analysis
            </h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                isLive
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {isLive ? 'Supabase Live' : 'Cached'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#526E7B] dark:text-[#9BB5C4] mt-0.5">
            Reflective Functioning Questionnaire (RFQ / বাংলা মানসিক প্রশ্নাবলি) assessment metrics, individual response inspector & subscales.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportData('csv')}
            title="Export filtered records as CSV"
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] bg-white dark:bg-[#203541] hover:bg-[#EAF4F8] dark:hover:bg-[#192831] text-[#263B46] dark:text-[#EAF4F8] flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Download size={13} className="text-[#4D91AD]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => exportData('xlsx')}
            title="Export filtered records as Excel spreadsheet"
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] bg-white dark:bg-[#203541] hover:bg-[#EAF4F8] dark:hover:bg-[#192831] text-[#263B46] dark:text-[#EAF4F8] flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={13} className="text-emerald-600" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={loadData}
            title="Refresh from Supabase"
            className="p-2 text-[#526E7B] dark:text-[#9BB5C4] hover:text-[#263B46] dark:hover:text-[#EAF4F8] hover:bg-white dark:hover:bg-[#203541] rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] transition-colors cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* ─── A. OVERALL ANALYSIS DASHBOARD (Summary KPI Cards) ─────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {/* Total & Verified Submissions */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-5 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#526E7B] dark:text-[#9BB5C4] uppercase tracking-wider">
              Submissions
            </span>
            <FileText size={18} className="text-[#4D91AD] dark:text-[#63B8C6]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#263B46] dark:text-[#EAF4F8]">
              {stats.totalSubmissions}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {stats.realSubmissions} Genuine
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#526E7B] dark:text-[#9BB5C4] mt-2 pt-2 border-t border-[#C5DCE4]/50 dark:border-[#2D4654]/50">
            <span>Completed: {stats.completedSubmissions}/{stats.totalSubmissions}</span>
            <span className="text-amber-600 dark:text-amber-400 font-medium">{stats.testSubmissions} Test Record</span>
          </div>
        </div>

        {/* Average Total Score (Genuine Only) */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-5 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#526E7B] dark:text-[#9BB5C4] uppercase tracking-wider">
              Genuine Avg Total Score
            </span>
            <Sparkles size={18} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#263B46] dark:text-[#EAF4F8]">
              {stats.avgTotalScore !== null ? `${stats.avgTotalScore}` : '—'}
            </span>
            <span className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">/ 90</span>
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2 pt-2 border-t border-[#C5DCE4]/50 dark:border-[#2D4654]/50 flex items-center gap-1 font-medium">
            <CheckCircle2 size={12} /> Strictly excludes test records
          </div>
        </div>

        {/* Section ক & খ Averages */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-5 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#526E7B] dark:text-[#9BB5C4] uppercase tracking-wider">
              Self & Others Averages
            </span>
            <User size={18} className="text-[#6567C9]" />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div className="bg-[#F7FAFC] dark:bg-[#192831] p-2 rounded-lg">
              <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4] block">ক (Self):</span>
              <span className="text-sm font-bold text-[#263B46] dark:text-[#EAF4F8]">
                {stats.avgSectionA !== null ? `${stats.avgSectionA} / 35` : '—'}
              </span>
            </div>
            <div className="bg-[#F7FAFC] dark:bg-[#192831] p-2 rounded-lg">
              <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4] block">খ (Others):</span>
              <span className="text-sm font-bold text-[#263B46] dark:text-[#EAF4F8]">
                {stats.avgSectionB !== null ? `${stats.avgSectionB} / 15` : '—'}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#526E7B] dark:text-[#9BB5C4] mt-2">Self & interpersonal awareness</p>
        </div>

        {/* Section গ & ঘ Averages */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-5 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#526E7B] dark:text-[#9BB5C4] uppercase tracking-wider">
              Perspective & Coping
            </span>
            <Layers size={18} className="text-[#0D9488]" />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div className="bg-[#F7FAFC] dark:bg-[#192831] p-2 rounded-lg">
              <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4] block">গ (Perspective):</span>
              <span className="text-sm font-bold text-[#263B46] dark:text-[#EAF4F8]">
                {stats.avgSectionC !== null ? `${stats.avgSectionC} / 15` : '—'}
              </span>
            </div>
            <div className="bg-[#F7FAFC] dark:bg-[#192831] p-2 rounded-lg">
              <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4] block">ঘ (Solving):</span>
              <span className="text-sm font-bold text-[#263B46] dark:text-[#EAF4F8]">
                {stats.avgSectionD !== null ? `${stats.avgSectionD} / 25` : '—'}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#526E7B] dark:text-[#9BB5C4] mt-2">Problem solving & emotion regulation</p>
        </div>
      </div>

      {/* ─── VISUALIZATIONS SECTION ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        {/* Chart 1: Participant Total Score Comparison */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-6 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#263B46] dark:text-[#EAF4F8]">
                Participant Score Comparison
              </h3>
              <p className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                Total Mentalization Score (Out of 90) across submissions
              </p>
            </div>
            <BarChart3 size={18} className="text-[#4D91AD] dark:text-[#63B8C6]" />
          </div>

          <div className="h-60 sm:h-64 w-full">
            {scoreComparisonData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreComparisonData} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="participant" tick={{ fontSize: 12, fill: '#888' }} />
                  <YAxis domain={[0, 90]} tick={{ fontSize: 12, fill: '#888' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-[#1A262F] p-3 rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] shadow-md text-xs">
                            <p className="font-bold text-[#263B46] dark:text-[#EAF4F8]">
                              {d.participant} ({d.name})
                            </p>
                            <p className="text-sm font-extrabold text-[#4D91AD] dark:text-[#63B8C6] mt-1">
                              Total Score: {d.totalScore} / 90
                            </p>
                            <p className="text-[11px] text-[#526E7B] dark:text-[#9BB5C4] mt-0.5">
                              Classification: {d.isTest ? '⚠️ Test / Calibration Record' : '✅ Genuine Research Participant'}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="totalScore" radius={[6, 6, 0, 0]}>
                    {scoreComparisonData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isTest ? '#F59E0B' : '#0D9488'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                No questionnaire records available
              </div>
            )}
          </div>
          <div className="flex items-center justify-center gap-6 mt-2 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="w-3 h-3 rounded-sm bg-[#0D9488]" /> Genuine Research Participant
            </span>
            <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
              <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" /> Test / Calibration Record
            </span>
          </div>
        </div>

        {/* Chart 2: Section Averages (Real Participants vs Max Potential) */}
        <div className="bg-white dark:bg-[#203541] p-4 sm:p-6 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#263B46] dark:text-[#EAF4F8]">
                Section-wise Research Averages
              </h3>
              <p className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                Average subscores for genuine participants vs maximum section capacity
              </p>
            </div>
            <Layers size={18} className="text-[#6567C9]" />
          </div>

          <div className="h-60 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectionBreakdownData} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="section" tick={{ fontSize: 11, fill: '#888' }} />
                <YAxis domain={[0, 40]} tick={{ fontSize: 12, fill: '#888' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-white dark:bg-[#1A262F] p-3 rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] shadow-md text-xs">
                          <p className="font-bold text-[#263B46] dark:text-[#EAF4F8]">{d.section}</p>
                          <p className="text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                            Genuine Research Average: {d.realAverage}
                          </p>
                          <p className="text-[#526E7B] dark:text-[#9BB5C4]">Max Potential Capacity: {d.maxPossible}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 5 }} />
                <Bar name="Genuine Research Average" dataKey="realAverage" fill="#4D91AD" radius={[6, 6, 0, 0]} />
                <Bar name="Maximum Potential" dataKey="maxPossible" fill="#CBD5E1" radius={[6, 6, 0, 0]} opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[11px] text-[#526E7B] dark:text-[#9BB5C4] mt-2">
            Calculated dynamically from verified genuine participants.
          </p>
        </div>
      </div>

      {/* ─── B. PARTICIPANT RESULTS TABLE ─────────────────────────────── */}
      <div className="bg-white dark:bg-[#203541] rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] overflow-hidden shadow-xs mb-8">
        {/* Table Controls */}
        <div className="p-4 sm:p-5 border-b border-[#C5DCE4] dark:border-[#2D4654] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm sm:text-base font-bold text-[#263B46] dark:text-[#EAF4F8]">
              Participant Responses Table
            </h3>
            <span className="text-xs text-[#526E7B] dark:text-[#9BB5C4] bg-[#EAF4F8] dark:bg-[#192831] px-2.5 py-0.5 rounded-full font-medium">
              {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BB5C4]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search participant ID or name..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] bg-[#F7FAFC] dark:bg-[#192831] text-[#263B46] dark:text-[#EAF4F8] focus:outline-hidden focus:ring-1 focus:ring-[#4D91AD] w-44 sm:w-56"
              />
            </div>

            {/* Classification Filter Buttons */}
            <div className="flex items-center gap-1 bg-[#F7FAFC] dark:bg-[#192831] p-1 rounded-lg border border-[#C5DCE4] dark:border-[#2D4654]">
              {(['All', 'Real', 'Test'] as const).map((filterOpt) => (
                <button
                  key={filterOpt}
                  onClick={() => setStatusFilter(filterOpt)}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                    statusFilter === filterOpt
                      ? 'bg-[#4D91AD] text-white shadow-xs'
                      : 'text-[#526E7B] dark:text-[#9BB5C4] hover:text-[#263B46] dark:hover:text-[#EAF4F8]'
                  }`}
                >
                  {filterOpt === 'All' ? 'All' : filterOpt === 'Real' ? 'Genuine Only' : 'Test Only'}
                </button>
              ))}
            </div>

            {/* Completion Filter */}
            <div className="flex items-center gap-1 bg-[#F7FAFC] dark:bg-[#192831] p-1 rounded-lg border border-[#C5DCE4] dark:border-[#2D4654]">
              {(['All', 'Complete'] as const).map((cOpt) => (
                <button
                  key={cOpt}
                  onClick={() => setCompletionFilter(cOpt)}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                    completionFilter === cOpt
                      ? 'bg-[#6567C9] text-white shadow-xs'
                      : 'text-[#526E7B] dark:text-[#9BB5C4] hover:text-[#263B46] dark:hover:text-[#EAF4F8]'
                  }`}
                >
                  {cOpt === 'All' ? 'All Status' : '18/18 Completed'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F7FAFC] dark:bg-[#192831] text-[#526E7B] dark:text-[#9BB5C4] font-semibold border-b border-[#C5DCE4] dark:border-[#2D4654]">
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-3">Participant Name</th>
                <th className="py-3 px-3">Classification</th>
                <th className="py-3 px-3">Submission Date & Time</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-center" title="Section ক: Items 1 to 7 (Range: 7 to 35)">
                  ক (Self)
                </th>
                <th className="py-3 px-3 text-center" title="Section খ: Items 8 to 10 (Range: 3 to 15)">
                  খ (Others)
                </th>
                <th className="py-3 px-3 text-center" title="Section গ: Items 11 to 13 (Range: 3 to 15)">
                  গ (Perspective)
                </th>
                <th className="py-3 px-3 text-center" title="Section ঘ: Items 14 to 18 (Range: 5 to 25)">
                  ঘ (Solving)
                </th>
                <th className="py-3 px-3 text-center">Total Score</th>
                <th className="py-3 px-4 text-right">Inspect Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C5DCE4] dark:divide-[#2D4654]">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                    Loading questionnaire submissions from Supabase...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                    No questionnaire records match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const isSelected = selectedRecord?.id === r.id;
                  const isComplete = Object.keys(r.qAnswers).length === 18;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRecord(r)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#EAF4F8]/80 dark:bg-[#192831]'
                          : 'hover:bg-[#F7FAFC] dark:hover:bg-[#192831]/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-xs text-[#263B46] dark:text-[#EAF4F8] bg-white dark:bg-[#111C23] px-2.5 py-1 rounded-md border border-[#C5DCE4] dark:border-[#2D4654]">
                          {r.participantCode}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-semibold text-xs text-[#263B46] dark:text-[#EAF4F8]">
                          {r.participantName}
                        </p>
                        <p className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">
                          {r.age ? `${r.age} yrs` : 'Age N/A'}, {r.gender || 'N/A'} · ADHD:{' '}
                          <span className={`font-semibold ${
                            (r.adhdDiagnosis || '').toLowerCase() === 'yes'
                              ? 'text-amber-600 dark:text-amber-400'
                              : ''
                          }`}>
                            {(r.adhdDiagnosis || '').toLowerCase() === 'yes'
                              ? 'Yes'
                              : (r.adhdDiagnosis || '').toLowerCase() === 'no'
                              ? 'No'
                              : 'N/A'}
                          </span>
                        </p>
                      </td>

                      <td className="py-3 px-3">
                        {r.isTest ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                            <AlertTriangle size={10} /> TEST RECORD
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                            <CheckCircle2 size={10} /> GENUINE RESEARCH
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-xs text-[#526E7B] dark:text-[#9BB5C4] whitespace-nowrap">
                        {formatDate(r.submittedAt)}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            isComplete
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800'
                          }`}
                        >
                          {isComplete ? 'Complete (18/18)' : 'Incomplete'}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center font-semibold text-xs text-[#263B46] dark:text-[#EAF4F8]">
                        {r.sectionAScore} <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">/35</span>
                      </td>

                      <td className="py-3 px-3 text-center font-semibold text-xs text-[#263B46] dark:text-[#EAF4F8]">
                        {r.sectionBScore} <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">/15</span>
                      </td>

                      <td className="py-3 px-3 text-center font-semibold text-xs text-[#263B46] dark:text-[#EAF4F8]">
                        {r.sectionCScore} <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">/15</span>
                      </td>

                      <td className="py-3 px-3 text-center font-semibold text-xs text-[#263B46] dark:text-[#EAF4F8]">
                        {r.sectionDScore} <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">/25</span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className="font-extrabold text-sm text-[#0D9488] dark:text-[#63B8C6]">
                          {r.totalScore}
                        </span>{' '}
                        <span className="text-[10px] text-[#526E7B] dark:text-[#9BB5C4]">/90</span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRecord(r);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#4D91AD] text-white border-[#4D91AD]'
                              : 'text-[#4D91AD] dark:text-[#63B8C6] border-[#C5DCE4] dark:border-[#2D4654] hover:bg-[#EAF4F8] dark:hover:bg-[#111C23]'
                          }`}
                        >
                          <Eye size={12} />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── C & D. INDIVIDUAL PARTICIPANT RESPONSE INSPECTOR ──────────── */}
      {selectedRecord ? (
        <div id="participant-inspector" className="bg-white dark:bg-[#203541] rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] p-5 sm:p-7 shadow-sm mb-10">
          {/* Header of Inspector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C5DCE4] dark:border-[#2D4654]">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm sm:text-base font-extrabold text-[#263B46] dark:text-[#EAF4F8] bg-[#EAF4F8] dark:bg-[#111C23] px-3 py-1.5 rounded-xl border border-[#C5DCE4] dark:border-[#2D4654]">
                {selectedRecord.participantCode}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#263B46] dark:text-[#EAF4F8]">
                    {selectedRecord.participantName}
                  </h3>
                  {selectedRecord.isTest ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300">
                      TEST RECORD (Excluded from Stats)
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300">
                      GENUINE RESEARCH PARTICIPANT
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                  Completed: {formatDate(selectedRecord.submittedAt)} · Participant ID: {selectedRecord.participantId}
                </p>
              </div>
            </div>

            {/* Switcher & Single Export */}
            <div className="flex items-center gap-2">
              <select
                value={selectedRecord.id}
                onChange={(e) => {
                  const found = records.find((r) => r.id === e.target.value);
                  if (found) setSelectedRecord(found);
                }}
                className="text-xs py-1.5 px-3 rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] bg-[#F7FAFC] dark:bg-[#192831] text-[#263B46] dark:text-[#EAF4F8]"
              >
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.participantCode} — {r.participantName} ({r.isTest ? 'Test' : 'Genuine'})
                  </option>
                ))}
              </select>

              <button
                onClick={() => exportSingleParticipant(selectedRecord)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#C5DCE4] dark:border-[#2D4654] bg-[#F7FAFC] dark:bg-[#192831] hover:bg-[#EAF4F8] text-[#263B46] dark:text-[#EAF4F8] flex items-center gap-1.5 cursor-pointer"
                title="Download JSON report for this participant"
              >
                <Download size={13} />
                <span>Export Report</span>
              </button>
            </div>
          </div>

          {/* Scores Overview Grid for Selected Participant */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 my-5">
            <div className="p-3.5 rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/20">
              <span className="text-[11px] font-semibold text-teal-800 dark:text-teal-300 block">
                Total RFQ Score
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-teal-900 dark:text-teal-200">
                {selectedRecord.totalScore}{' '}
                <span className="text-xs font-normal text-teal-600 dark:text-teal-400">/ 90</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20">
              <span className="text-[11px] font-semibold text-blue-800 dark:text-blue-300 block">
                (ক) নিজের ক্ষেত্রে…
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-blue-900 dark:text-blue-200">
                {selectedRecord.sectionAScore}{' '}
                <span className="text-xs font-normal text-blue-600 dark:text-blue-400">/ 35</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/60 dark:bg-purple-950/20">
              <span className="text-[11px] font-semibold text-purple-800 dark:text-purple-300 block">
                (খ) অন্যদের ক্ষেত্রে…
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-purple-900 dark:text-purple-200">
                {selectedRecord.sectionBScore}{' '}
                <span className="text-xs font-normal text-purple-600 dark:text-purple-400">/ 15</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/20">
              <span className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 block">
                (গ) দৃষ্টিভঙ্গি বিবেচনা…
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-indigo-900 dark:text-indigo-200">
                {selectedRecord.sectionCScore}{' '}
                <span className="text-xs font-normal text-indigo-600 dark:text-indigo-400">/ 15</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20">
              <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 block">
                (ঘ) সমস্যা সমাধান…
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">
                {selectedRecord.sectionDScore}{' '}
                <span className="text-xs font-normal text-emerald-600 dark:text-emerald-400">/ 25</span>
              </span>
            </div>
          </div>

          {/* ALL 18 QUESTIONS AND SELECTED ANSWERS INSPECTOR */}
          <div className="mt-6 pt-4 border-t border-[#C5DCE4] dark:border-[#2D4654] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-[#263B46] dark:text-[#EAF4F8]">
                  Complete 18-Question Response Breakdown
                </h4>
                <p className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                  Organized into the original 4 Bengali sections with all 5 answer choices displayed per question.
                </p>
              </div>
              <span className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                Highlighted option = Participant's Selected Answer
              </span>
            </div>

            {QUESTIONNAIRE_SECTIONS.map((sec) => (
              <div
                key={sec.id}
                className="bg-[#F7FAFC] dark:bg-[#192831] p-4 sm:p-5 rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654]"
              >
                {/* Section Header */}
                <div className="flex items-center justify-between mb-4 border-b border-[#C5DCE4] dark:border-[#2D4654] pb-2.5">
                  <div>
                    <h5 className="text-sm font-bold text-[#263B46] dark:text-[#EAF4F8]">
                      {sec.titleBn}
                    </h5>
                    <p className="text-xs text-[#526E7B] dark:text-[#9BB5C4]">
                      {sec.subtitleBn} (প্রশ্ন {sec.questionRange[0]} থেকে {sec.questionRange[1]})
                    </p>
                  </div>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-lg bg-white dark:bg-[#203541] border border-[#C5DCE4] dark:border-[#2D4654] text-[#4D91AD] dark:text-[#63B8C6]">
                    Section Score:{' '}
                    {sec.id === 'ka'
                      ? `${selectedRecord.sectionAScore} / 35`
                      : sec.id === 'kha'
                      ? `${selectedRecord.sectionBScore} / 15`
                      : sec.id === 'ga'
                      ? `${selectedRecord.sectionCScore} / 15`
                      : `${selectedRecord.sectionDScore} / 25`}
                  </span>
                </div>

                {/* Question Cards */}
                <div className="space-y-4">
                  {sec.questions.map((q) => {
                    const selectedVal = selectedRecord.qAnswers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="bg-white dark:bg-[#203541] p-4 rounded-xl border border-[#C5DCE4] dark:border-[#2D4654] shadow-2xs"
                      >
                        {/* Question Text */}
                        <div className="flex items-start gap-2.5 mb-3">
                          <span className="w-6 h-6 rounded-md bg-[#D5E8EF] dark:bg-[#192831] text-[#4D91AD] dark:text-[#63B8C6] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {q.numberBn}
                          </span>
                          <p className="text-xs sm:text-sm font-medium text-[#263B46] dark:text-[#EAF4F8] leading-relaxed">
                            {q.textBn}
                          </p>
                        </div>

                        {/* All 5 Answer Options Display */}
                        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-[#C5DCE4]/40 dark:border-[#2D4654]/40">
                          {QUESTIONNAIRE_OPTIONS.map((opt) => {
                            const isSelected = selectedVal === opt.value;
                            return (
                              <div
                                key={opt.value}
                                className={`p-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between gap-1.5 ${
                                  isSelected
                                    ? 'bg-[#0D9488] text-white shadow-xs font-bold ring-2 ring-[#0D9488]/30 dark:ring-[#63B8C6]/50'
                                    : 'bg-[#F7FAFC] dark:bg-[#192831] text-[#526E7B] dark:text-[#9BB5C4] border border-[#C5DCE4]/60 dark:border-[#2D4654]/60 opacity-75'
                                }`}
                              >
                                <span>
                                  {opt.value}. {opt.labelBn}
                                </span>
                                {isSelected && (
                                  <span className="w-4 h-4 rounded-full bg-white text-[#0D9488] flex items-center justify-center shrink-0">
                                    <Check size={10} className="stroke-[3]" />
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#203541] rounded-2xl border border-[#C5DCE4] dark:border-[#2D4654] p-8 text-center text-xs text-[#526E7B] dark:text-[#9BB5C4]">
          Select a participant from the table above to inspect their complete 18-question response breakdown.
        </div>
      )}
    </AdminLayout>
  );
}
