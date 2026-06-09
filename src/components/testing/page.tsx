"use client";

import React, { useState, useRef } from "react";
import { CheckCircle, AlertCircle, Copy, Hash, Code } from "lucide-react";

interface RowData {
  [key: string]: string;
}

export default function ExcelToJsonParser() {
  const [rawData, setRawData] = useState("");
  const [jsonData, setJsonData] = useState<RowData[]>([]);
  const [errors, setErrors] = useState<
    { row: number; msg: string; field: string }[]
  >([]);
  const [duplicates, setDuplicates] = useState<
    { row: number; email: string }[]
  >([]);
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null);

  const tableRowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  const parseData = (text: string) => {
    if (!text.trim()) {
      setJsonData([]);
      setErrors([]);
      setDuplicates([]);
      return;
    }

    const lines = text.trim().split("\n");
    const rows = lines.map((line) => line.split("\t"));
    const firstRow = rows[0];

    const hasHeader = firstRow.some(
      (cell) =>
        cell.toLowerCase().includes("email") ||
        cell.toLowerCase().includes("name"),
    );

    let headers: string[] = [];
    let dataRows: string[][] = [];

    if (hasHeader) {
      headers = firstRow.map((h) => h.trim());
      dataRows = rows.slice(1);
    } else {
      headers = firstRow.map((_, i) => String.fromCharCode(65 + i));
      dataRows = rows;
    }

    const formattedData = dataRows.map((row) => {
      const obj: RowData = {};
      headers.forEach((header, i) => {
        obj[header] = row[i]?.trim() || "";
      });
      return obj;
    });

    updateAndValidate(formattedData);
  };

  const updateAndValidate = (data: RowData[]) => {
    setJsonData(data);
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const emailHeader = headers.find((h) => h.toLowerCase().includes("email"));
    const newErrors: { row: number; msg: string; field: string }[] = [];
    const emailMap: { [key: string]: number[] } = {};
    const newDuplicates: { row: number; email: string }[] = [];

    if (emailHeader) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      data.forEach((row, index) => {
        const email = row[emailHeader];
        if (email) {
          if (!emailRegex.test(email)) {
            newErrors.push({
              row: index,
              msg: `Invalid: ${email}`,
              field: emailHeader,
            });
          }
          if (!emailMap[email]) emailMap[email] = [];
          emailMap[email].push(index);
        }
      });

      Object.keys(emailMap).forEach((email) => {
        if (emailMap[email].length > 1) {
          emailMap[email].forEach((rowIndex) => {
            newDuplicates.push({ row: rowIndex, email });
          });
        }
      });
    }
    setErrors(newErrors);
    setDuplicates(newDuplicates);
  };

  const handleCellEdit = (rowIndex: number, key: string, value: string) => {
    const updatedData = [...jsonData];
    updatedData[rowIndex][key] = value;
    updateAndValidate(updatedData);
  };

  const scrollToRow = (index: number) => {
    setHighlightedRow(index);
    tableRowRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setTimeout(() => setHighlightedRow(null), 3000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2));
    alert("JSON copied to clipboard!");
  };

  return (
    <div className="p-8 max-w-[1660px] w-[95%] mx-auto space-y-6 font-sans bg-gray-50/30 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Excel to{" "}
            <span className="text-blue-600 font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
              JSON Live
            </span>
          </h1>
          <p className="text-gray-500 font-medium">
            Paste, edit, and validate your spreadsheet data in real-time.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setRawData("");
              setJsonData([]);
              setErrors([]);
              setDuplicates([]);
            }}
            className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-all"
          >
            Clear All
          </button>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-slate-200"
          >
            <Copy size={18} /> Export JSON
          </button>
        </div>
      </div>

      {/* Input Area */}
      <textarea
        className="w-full h-44 p-5 border-2 border-white rounded-3xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-sm font-mono leading-relaxed"
        placeholder="Paste your Excel cells here (Ctrl+V)..."
        value={rawData}
        onChange={(e) => {
          setRawData(e.target.value);
          parseData(e.target.value);
        }}
      />

      {jsonData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar: Validation & JSON Preview */}
          <div className="lg:col-span-4 space-y-6">
            {/* Validation Panel */}
            <div className="p-5 border border-white rounded-3xl bg-white shadow-xl shadow-gray-200/50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                <AlertCircle size={18} className="text-amber-500" /> Validation
                Status
              </h3>

              <div className="space-y-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                {errors.length === 0 && duplicates.length === 0 ? (
                  <div className="py-6 text-center bg-green-50/50 rounded-2xl border border-green-100">
                    <CheckCircle
                      size={32}
                      className="text-green-500 mx-auto mb-2"
                    />
                    <p className="text-green-700 text-sm font-semibold">
                      Everything looks perfect!
                    </p>
                  </div>
                ) : (
                  <>
                    {errors.map((err, i) => (
                      <div
                        key={`err-${i}`}
                        onClick={() => scrollToRow(err.row)}
                        className="p-3 bg-red-50 border border-red-100 rounded-xl cursor-pointer hover:scale-[1.02] transition-transform"
                      >
                        <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">
                          Format Error
                        </p>
                        <p className="text-sm text-red-700 font-medium truncate">
                          {err.msg}
                        </p>
                      </div>
                    ))}
                    {duplicates.map((dup, i) => (
                      <div
                        key={`dup-${i}`}
                        onClick={() => scrollToRow(dup.row)}
                        className="p-3 bg-amber-50 border border-amber-100 rounded-xl cursor-pointer hover:scale-[1.02] transition-transform"
                      >
                        <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
                          Duplicate
                        </p>
                        <p className="text-sm text-amber-700 font-medium truncate">
                          {dup.email}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* JSON Code Preview */}
            <div className="p-5 border border-white rounded-3xl bg-slate-900 shadow-xl overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                  <Code size={18} className="text-blue-400" /> JSON Preview
                </h3>
                <button
                  onClick={copyToClipboard}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <Copy size={14} />
                </button>
              </div>
              <pre className="text-[11px] text-blue-100/80 font-mono overflow-y-auto max-h-[400px] custom-scrollbar-dark leading-relaxed">
                {JSON.stringify(jsonData, null, 2)}
              </pre>
            </div>
          </div>

          {/* Main Content: Editable Table */}
          <div className="lg:col-span-8 border border-white rounded-3xl shadow-xl shadow-gray-200/50 bg-white overflow-hidden flex flex-col h-fit max-h-[85vh]">
            <div className="overflow-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
                  <tr>
                    {/* <th className="p-4 text-[10px] font-black text-slate-400 w-12 text-center uppercase tracking-widest">
                      <Hash size={14} className="mx-auto" />
                    </th> */}
                    {Object.keys(jsonData[0] || {}).map((header) => (
                      <th
                        key={header}
                        className="p-4 text-xs font-bold text-slate-600 uppercase tracking-wider"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {jsonData.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      ref={(el) => { tableRowRefs.current[rowIndex] = el; }}
                      className={`transition-all duration-700 ${highlightedRow === rowIndex ? "bg-blue-50 ring-2 ring-blue-400 ring-inset z-20 relative" : "hover:bg-slate-50/50"}`}
                    >
                      {/* <td className="p-4 text-[11px] font-bold text-slate-300 text-center">
                        {rowIndex + 1}
                      </td> */}
                      {Object.keys(row).map((key) => {
                        const isEmail = key.toLowerCase().includes("email");
                        const hasError = errors.some(
                          (e) => e.row === rowIndex && e.field === key,
                        );
                        const isDup = duplicates.some(
                          (d) => d.row === rowIndex,
                        );

                        return (
                          <td key={key} className="p-2">
                            <input
                              type="text"
                              value={row[key]}
                              onChange={(e) =>
                                handleCellEdit(rowIndex, key, e.target.value)
                              }
                              className={`w-full p-2.5 text-sm rounded-xl border bg-transparent focus:bg-white focus:shadow-sm outline-none transition-all
                                ${isEmail && (hasError || isDup) ? "border-red-200 text-red-600 bg-red-50/50 placeholder:text-red-300" : "border-transparent hover:border-slate-200 focus:border-blue-400"}
                              `}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
