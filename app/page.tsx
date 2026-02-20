'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardPaste, 
  Copy, 
  Trash2, 
  Table as TableIcon, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  FileSpreadsheet, 
  Download,
  FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface SimpleRow {
  ReferenceNo: string;
  TicketDate: string;
  Vehicle: string;
  RA: string;
  TicketType: string;
  IssuedBy: string;
  StartOfHireDate: string;
  SubmissionPin: string;
}

export default function PCNConverter() {
  const [inputText, setInputText] = useState('');
  const [copied, setCopied] = useState(false);

  const parsedData = useMemo(() => {
    if (!inputText.trim()) return [];

    const lines = inputText.split(/\r?\n/);
    if (lines.length < 1) return [];

    // The first line is usually headers
    const headers = lines[0].split('\t').map(h => h.trim());
    
    // Find indices for our required fields
    const idx = {
      pcnRef: headers.indexOf('PCN Ref'),
      dateOfOffence: headers.indexOf('Date of Offence'),
      vehicleReg: headers.indexOf('Vehicle Reg'),
      infraction: headers.indexOf('Infraction'),
      issuingAuth: headers.indexOf('Issuing Authourities'),
      hireStart: headers.indexOf('Hire start date'),
      proClaim: headers.indexOf('Pro Claim'),
    };

    const results: SimpleRow[] = [];

    // If we can't find headers, it might be just data. 
    // But we'll assume the first line is headers if it contains "PCN Ref"
    const hasHeaders = idx.pcnRef !== -1;
    const startIndex = hasHeaders ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cells = line.split('\t');
      
      const getVal = (headerIdx: number, fallbackIdx: number) => {
        const index = headerIdx !== -1 ? headerIdx : fallbackIdx;
        return cells[index]?.trim() || '';
      };

      results.push({
        ReferenceNo: getVal(idx.pcnRef, 6),
        TicketDate: getVal(idx.dateOfOffence, 13),
        Vehicle: getVal(idx.vehicleReg, 10),
        RA: getVal(idx.proClaim, 1),
        TicketType: getVal(idx.infraction, 21),
        IssuedBy: getVal(idx.issuingAuth, 5),
        StartOfHireDate: getVal(idx.hireStart, 11),
        SubmissionPin: '',
      });
    }

    return results;
  }, [inputText]);

  const getResultText = useCallback(() => {
    const header = "ReferenceNo\tTicket Date\tVehicle\tRA\tTicketType\tIssuedBy\tStartOfHireDate\tSubmissionPin";
    const body = parsedData.map(row => 
      `${row.ReferenceNo}\t${row.TicketDate}\t${row.Vehicle}\t${row.RA}\t${row.TicketType}\t${row.IssuedBy}\t${row.StartOfHireDate}\t${row.SubmissionPin}`
    ).join('\n');

    return `${header}\n${body}`;
  }, [parsedData]);

  const handleCopy = useCallback(() => {
    if (parsedData.length === 0) return;
    navigator.clipboard.writeText(getResultText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [parsedData, getResultText]);

  const handleDownload = useCallback(() => {
    if (parsedData.length === 0) return;
    
    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(parsedData.map(row => ({
      'ReferenceNo': row.ReferenceNo,
      'Ticket Date': row.TicketDate,
      'Vehicle': row.Vehicle,
      'RA': row.RA,
      'TicketType': row.TicketType,
      'IssuedBy': row.IssuedBy,
      'StartOfHireDate': row.StartOfHireDate,
      'SubmissionPin': row.SubmissionPin
    })));

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PCN Export");

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    
    // Download
    XLSX.writeFile(wb, `pcn-export-${timestamp}.xlsx`);
  }, [parsedData]);

  const handleClear = () => {
    setInputText('');
  };

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 bg-black rounded-lg">
              <FileSpreadsheet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">PCN Data Converter</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Extract essential data from complex spreadsheets instantly.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={parsedData.length === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all shadow-sm border
                ${parsedData.length > 0 
                  ? 'bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-50' 
                  : 'bg-zinc-50 text-zinc-400 border-zinc-100 cursor-not-allowed'}`}
            >
              <FileText className="w-4 h-4" />
              Download Excel
            </button>

            <button
              onClick={handleCopy}
              disabled={parsedData.length === 0}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all shadow-sm
                ${parsedData.length > 0 
                  ? 'bg-black text-white hover:bg-zinc-800' 
                  : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`}
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Result
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)]">
        {/* Input Section */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
              <ClipboardPaste className="w-3 h-3" />
              Input (Complex Data)
            </label>
            <span className="text-[10px] font-mono text-zinc-400">FORMAT: EXCEL TAB-SEPARATED</span>
          </div>
          <div className="relative flex-1 group">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste the complete spreadsheet data here..."
              className="w-full h-full p-4 font-mono text-sm bg-white border border-zinc-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none resize-none transition-all group-hover:border-zinc-300"
            />
            {inputText.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                <div className="text-center">
                  <ClipboardPaste className="w-12 h-12 mx-auto mb-2 text-zinc-300" />
                  <p className="text-sm">Paste data here</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Output Section */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
              <TableIcon className="w-3 h-3" />
              Result (Simple Format)
            </label>
            <span className="text-[10px] font-mono text-zinc-400">
              {parsedData.length} RECORDS FOUND
            </span>
          </div>
          
          <div className="flex-1 bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
            {parsedData.length > 0 ? (
              <div className="overflow-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-zinc-50 border-b border-zinc-200 z-10">
                    <tr>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Ref No</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Ticket Date</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Vehicle</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">RA</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Type</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Issued By</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 border-r border-zinc-100">Hire Start</th>
                      <th className="p-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">Pin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    <AnimatePresence initial={false}>
                      {parsedData.map((row, i) => (
                        <motion.tr 
                          key={i}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(i * 0.02, 0.5) }}
                          className="hover:bg-zinc-50 transition-colors group"
                        >
                          <td className="p-3 text-xs font-mono border-r border-zinc-50">{row.ReferenceNo}</td>
                          <td className="p-3 text-xs border-r border-zinc-50 whitespace-nowrap">{row.TicketDate}</td>
                          <td className="p-3 text-xs font-semibold border-r border-zinc-50">{row.Vehicle}</td>
                          <td className="p-3 text-xs font-mono border-r border-zinc-50 text-emerald-600">{row.RA}</td>
                          <td className="p-3 text-[10px] border-r border-zinc-50">
                            <span className="px-2 py-0.5 bg-zinc-100 rounded text-zinc-600 uppercase font-bold">
                              {row.TicketType}
                            </span>
                          </td>
                          <td className="p-3 text-xs border-r border-zinc-50 max-w-[150px] truncate" title={row.IssuedBy}>
                            {row.IssuedBy}
                          </td>
                          <td className="p-3 text-xs border-r border-zinc-50 whitespace-nowrap">{row.StartOfHireDate}</td>
                          <td className="p-3 text-xs font-mono text-zinc-300 italic">{row.SubmissionPin || 'empty'}</td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 p-8 text-center">
                <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                  <ArrowRight className="w-8 h-8 opacity-20" />
                </div>
                <h3 className="text-zinc-900 font-medium mb-1">Waiting for data</h3>
                <p className="text-sm max-w-[250px]">
                  Paste the complex spreadsheet data in the field on the left to see the extraction.
                </p>
              </div>
            )}
            
            {parsedData.length > 0 && (
              <div className="p-3 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  <AlertCircle className="w-3 h-3" />
                  Verify data before copying
                </div>
                <div className="text-[10px] font-mono text-zinc-500">
                  READY FOR EXPORT
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
