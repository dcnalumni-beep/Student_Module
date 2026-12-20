import React, { useMemo, useState } from 'react';
import {
  FileText,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Search,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  List,
  AlignLeft,
  Phone,
  Mail,
  Calendar,
  Droplets,
  Hash,
} from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Determine whether an OCR line looks like noisy/garbled artifacts
 * (e.g., "s i", "I |", "[ « 7", single punctuation) rather than readable text.
 */
function isNoisyOcrLine(line) {
  const trimmed = line.trim();
  if (trimmed.length < 4) return true;
  const alnum = (trimmed.match(/[A-Za-z0-9]/g) || []).length;
  const ratio = alnum / trimmed.length;
  if (ratio < 0.55) return true;
  // Single-letter scattered tokens like "s i a |"
  const tokens = trimmed.split(/\s+/);
  const singleCharTokens = tokens.filter((t) => t.length === 1).length;
  if (tokens.length >= 2 && singleCharTokens / tokens.length > 0.6) return true;
  return false;
}

function normalizeDateToIso(raw) {
  const m = String(raw || '').match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (!m) return '';
  const [, d, mo, y] = m;
  if (Number(mo) < 1 || Number(mo) > 12 || Number(d) < 1 || Number(d) > 31) return '';
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export function RawTextInspector({
  rawText = '',
  avgOcrConfidence = 0,
  isOpen = true,
  onToggleOpen,
  onQuickFill,
}) {
  const [activeView, setActiveView] = useState('structured'); // 'structured' | 'cleaned' | 'raw'
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (value, key) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
  };

  const analysis = useMemo(() => {
    const rawLines = String(rawText || '')
      .replace(/\r/g, '')
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const indexedLines = rawLines.map((text, idx) => ({
      num: idx + 1,
      text,
      noisy: isNoisyOcrLine(text),
    }));

    const cleanLines = indexedLines.filter((l) => !l.noisy);
    const noisyCount = indexedLines.length - cleanLines.length;

    // Extract Key: Value lines cleanly
    const kvPairs = [];
    const freeLines = [];
    for (const line of cleanLines) {
      const m = line.text.match(/^([A-Za-z0-9\s./&()-]{2,34}):\s*(.{2,})$/);
      if (m) {
        kvPairs.push({
          num: line.num,
          label: m[1].trim(),
          value: m[2].replace(/[|[\]«»]+$/g, '').trim(),
        });
      } else {
        freeLines.push(line);
      }
    }

    const joined = rawLines.join('\n');

    // Pull out high-value recognizable snippets for quick copy / one-click fill
    const phones = [...new Set(
      [...joined.matchAll(/(?:\+?91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/g)].map((m) =>
        m[1].replace(/\D/g, '')
      )
    )].filter((p) => p.length === 10);

    const emails = [...new Set(
      [...joined.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)].map((m) =>
        m[0].toLowerCase()
      )
    )];

    const dates = [...new Set(
      [...joined.matchAll(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{4}\b/g)]
        .map((m) => ({ display: m[0], iso: normalizeDateToIso(m[0]) }))
        .filter((d) => d.iso)
        .map((d) => JSON.stringify(d))
    )].map((s) => JSON.parse(s));

    const bloodGroups = [...new Set(
      [...joined.matchAll(/\b((?:AB|A|B|O)\s*[+-](?:ve)?)\b/gi)].map((m) =>
        m[1].replace(/\s+|ve$/gi, '').toUpperCase()
      )
    )];

    const idNumbers = [...new Set(
      [...joined.matchAll(/\b\d{4}\s?\d{4}\s?\d{4}\b/g)].map((m) => m[0].replace(/\s+/g, ' '))
    )];

    return {
      indexedLines,
      cleanLines,
      noisyCount,
      kvPairs,
      freeLines,
      phones,
      emails,
      dates,
      bloodGroups,
      idNumbers,
      hasSnippets:
        phones.length > 0 ||
        emails.length > 0 ||
        dates.length > 0 ||
        bloodGroups.length > 0 ||
        idNumbers.length > 0,
    };
  }, [rawText]);

  const filteredRawLines = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return analysis.indexedLines;
    return analysis.indexedLines.filter((l) => l.text.toLowerCase().includes(q));
  }, [analysis.indexedLines, searchTerm]);

  const qualityMeta =
    avgOcrConfidence >= 75
      ? {
          label: `${avgOcrConfidence}% • Clear`,
          pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
        }
      : avgOcrConfidence >= 50
      ? {
          label: `${avgOcrConfidence}% • Moderate`,
          pill: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
        }
      : {
          label: avgOcrConfidence > 0 ? `${avgOcrConfidence}% • Low / Handwritten` : 'No Readable Text',
          pill: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700',
        };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
      {/* Header Bar */}
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-800/70">
        <button
          type="button"
          onClick={onToggleOpen}
          className="flex items-center gap-2 min-w-0 text-left"
        >
          <FileText className="w-4 h-4 text-[#0F172A] dark:text-slate-200 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-white truncate">
            Extracted Text Inspector
          </span>
          <span className={cn('px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap', qualityMeta.pill)}>
            {qualityMeta.label}
          </span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {rawText.trim() && (
            <button
              type="button"
              onClick={() => handleCopy(rawText.trim(), 'all')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
              title="Copy all extracted text"
            >
              {copiedKey === 'all' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            className="p-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-500"
            aria-label={isOpen ? 'Collapse extracted text' : 'Expand extracted text'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-slate-200 dark:border-slate-700">
          {/* Plain-English Low-Confidence Hint */}
          {avgOcrConfidence > 0 && avgOcrConfidence < 60 && (
            <div className="px-3.5 py-2 bg-amber-50/70 dark:bg-amber-950/25 border-b border-amber-200/70 dark:border-amber-800/50 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Handwritten or angled photo detected.</strong> Noisy characters are filtered out by default — click
                any detected snippet below to copy or fill directly into the form.
              </span>
            </div>
          )}

          {/* View Switcher Tabs */}
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveView('structured')}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors',
                  activeView === 'structured'
                    ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <Sparkles className="w-3 h-3" />
                Structured
              </button>
              <button
                type="button"
                onClick={() => setActiveView('cleaned')}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors',
                  activeView === 'cleaned'
                    ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <List className="w-3 h-3" />
                Cleaned ({analysis.cleanLines.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveView('raw')}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors',
                  activeView === 'raw'
                    ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <AlignLeft className="w-3 h-3" />
                Raw ({analysis.indexedLines.length})
              </button>
            </div>

            {analysis.noisyCount > 0 && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {analysis.noisyCount} noisy line{analysis.noisyCount === 1 ? '' : 's'} filtered
              </span>
            )}
          </div>

          {/* Empty State */}
          {!rawText.trim() ? (
            <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              No readable text was returned. Use the zoomed photo above to type details manually.
            </div>
          ) : activeView === 'structured' ? (
            <div className="p-3 space-y-3 max-h-56 overflow-y-auto">
              {/* Detected Quick-Fill Chips */}
              {analysis.hasSnippets && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Detected Values (Click to Copy or Fill)
                  </p>
                  <div className="space-y-1.5">
                    {analysis.phones.map((phone, i) => (
                      <div
                        key={`ph-${phone}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-blue-200 dark:border-blue-800/60 bg-blue-50/50 dark:bg-blue-950/25 px-2.5 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                          <Phone className="w-3.5 h-3.5 text-blue-600" />
                          {phone}
                        </span>
                        <div className="flex items-center gap-1">
                          {onQuickFill && (
                            <button
                              type="button"
                              onClick={() => onQuickFill(i === 0 ? 'phone' : 'parentPhone', phone)}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-blue-600 text-white hover:bg-blue-700 text-[11px] font-semibold"
                            >
                              {i === 0 ? 'Student Phone' : 'Parent Phone'}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(phone, `ph-${phone}`)}
                            className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50 text-slate-600 dark:text-slate-300"
                            title="Copy phone number"
                          >
                            {copiedKey === `ph-${phone}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    ))}

                    {analysis.emails.map((email) => (
                      <div
                        key={`em-${email}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-teal-200 dark:border-teal-800/60 bg-teal-50/50 dark:bg-teal-950/25 px-2.5 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-800 dark:text-slate-100 truncate">
                          <Mail className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span className="truncate">{email}</span>
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {onQuickFill && (
                            <button
                              type="button"
                              onClick={() => onQuickFill('email', email)}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-teal-600 text-white hover:bg-teal-700 text-[11px] font-semibold"
                            >
                              Email <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(email, `em-${email}`)}
                            className="p-1 rounded hover:bg-teal-100 dark:hover:bg-teal-900/50 text-slate-600 dark:text-slate-300"
                          >
                            {copiedKey === `em-${email}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    ))}

                    {analysis.dates.map((d) => (
                      <div
                        key={`dt-${d.iso}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-800 dark:text-slate-100">
                          <Calendar className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                          {d.display}
                        </span>
                        {onQuickFill && (
                          <button
                            type="button"
                            onClick={() => onQuickFill('dob', d.iso)}
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#0F172A] text-white hover:bg-slate-800 text-[11px] font-semibold"
                          >
                            Use DOB <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}

                    {analysis.bloodGroups.map((bg) => (
                      <div
                        key={`bg-${bg}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/50 dark:bg-rose-950/25 px-2.5 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-rose-800 dark:text-rose-200">
                          <Droplets className="w-3.5 h-3.5 text-rose-600" />
                          Blood Group: {bg}
                        </span>
                        {onQuickFill && (
                          <button
                            type="button"
                            onClick={() => onQuickFill('bloodGroup', bg)}
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-rose-600 text-white hover:bg-rose-700 text-[11px] font-semibold"
                          >
                            Fill <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}

                    {analysis.idNumbers.map((num) => (
                      <div
                        key={`id-${num}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-100">
                          <Hash className="w-3.5 h-3.5 text-slate-500" />
                          ID / Number: <strong>{num}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(num, `id-${num}`)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                        >
                          {copiedKey === `id-${num}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedKey === `id-${num}` ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detected Key-Value Pairs Table */}
              {analysis.kvPairs.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Label &amp; Value Pairs
                  </p>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                    {analysis.kvPairs.map((pair) => (
                      <div
                        key={`kv-${pair.num}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      >
                        <div className="min-w-0 flex-1 grid grid-cols-12 gap-2">
                          <span className="col-span-5 text-slate-500 dark:text-slate-400 font-medium truncate">
                            {pair.label}
                          </span>
                          <span className="col-span-7 font-mono text-slate-900 dark:text-slate-100 break-words">
                            {pair.value}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(pair.value, `kv-${pair.num}`)}
                          className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-500 shrink-0"
                          title={`Copy "${pair.value}"`}
                        >
                          {copiedKey === `kv-${pair.num}` ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Other Readable Lines */}
              {analysis.freeLines.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Other Readable Lines
                  </p>
                  <div className="space-y-1">
                    {analysis.freeLines.map((line) => (
                      <button
                        key={`fl-${line.num}`}
                        type="button"
                        onClick={() => handleCopy(line.text, `fl-${line.num}`)}
                        className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600 text-xs transition-colors group"
                        title="Click to copy line"
                      >
                        <span className="font-mono text-slate-800 dark:text-slate-200 break-words">
                          {line.text}
                        </span>
                        <span className="shrink-0 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200">
                          {copiedKey === `fl-${line.num}` ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : activeView === 'cleaned' ? (
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {analysis.cleanLines.length === 0 ? (
                <div className="p-4 text-xs text-slate-500 text-center">
                  All lines were flagged as low quality. Switch to <strong>Raw</strong> to inspect original characters.
                </div>
              ) : (
                analysis.cleanLines.map((line) => (
                  <button
                    key={`cl-${line.num}`}
                    type="button"
                    onClick={() => handleCopy(line.text, `cl-${line.num}`)}
                    className="w-full text-left px-3 py-1.5 flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs group"
                  >
                    <span className="font-mono text-[11px] text-slate-400 w-5 text-right shrink-0 select-none pt-0.5">
                      {line.num}
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 flex-1 break-words">
                      {line.text}
                    </span>
                    <span className="shrink-0 pt-0.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200">
                      {copiedKey === `cl-${line.num}` ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div>
              {/* Search Filter Bar for Full Raw Output */}
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter raw OCR lines..."
                    className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-1 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto bg-slate-50/40 dark:bg-slate-950/30 divide-y divide-slate-100/80 dark:divide-slate-800/60">
                {filteredRawLines.length === 0 ? (
                  <div className="p-3 text-xs text-slate-500 text-center">No lines matched &quot;{searchTerm}&quot;.</div>
                ) : (
                  filteredRawLines.map((line) => (
                    <div
                      key={`raw-${line.num}`}
                      className={cn(
                        'px-3 py-1 flex items-start gap-2.5 text-xs font-mono hover:bg-slate-100/80 dark:hover:bg-slate-800/50',
                        line.noisy
                          ? 'text-slate-400 dark:text-slate-500 italic'
                          : 'text-slate-800 dark:text-slate-200'
                      )}
                    >
                      <span className="text-[11px] text-slate-400 w-5 text-right shrink-0 select-none">
                        {line.num}
                      </span>
                      <span className="flex-1 break-words">{line.text}</span>
                      {line.noisy && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-500 not-italic shrink-0">
                          noise
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RawTextInspector;
