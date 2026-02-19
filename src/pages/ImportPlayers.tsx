import { useState } from "react";
import { Upload, FileDown, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { importColumns } from "@/data/mock-data";
import { showError, showSuccess } from "@/utils/toast";

const ImportPlayers = () => {
  const [fileName, setFileName] = useState<string | null>(null);

  const handleTemplateDownload = () => {
    showSuccess("Template download started.");
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    showSuccess(`${file.name} ready for validation.`);
  };

  const handleUpload = () => {
    if (!fileName) {
      showError("Attach a CSV before validating.");
      return;
    }
    showSuccess("Upload queued. Validation report en route.");
  };

  return (
    <div className="min-h-screen bg-[#FDF2F8] text-[#1F172A]">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-12">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.35em] text-[#F472B6]">
            Import lab
          </p>
          <h1 className="text-4xl font-semibold">Bulk players in minutes</h1>
          <p className="text-[#9D174D]/80">
            Validate files before touching production data with instant toast feedback.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Upload workspace
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-6 space-y-6 p-0">
              <label
                htmlFor="player-upload"
                className="flex flex-col items-center gap-3 rounded-[28px] border-2 border-dashed border-rose-200 bg-rose-50 p-8 text-center transition hover:border-rose-400 hover:bg-rose-100"
              >
                <Upload className="h-8 w-8 text-rose-500" />
                <p className="text-lg font-semibold text-rose-700">
                  Drag & drop CSV
                </p>
                <p className="text-sm text-rose-500">
                  or browse from your computer
                </p>
                <span className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white">
                  Browse files
                </span>
                <input
                  id="player-upload"
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {fileName && (
                  <p className="mt-3 text-sm text-rose-500">
                    Attached: <span className="font-semibold">{fileName}</span>
                  </p>
                )}
              </label>
              <div className="flex flex-wrap gap-4">
                <Button
                  className="flex-1 rounded-full bg-rose-600 px-6 text-white hover:bg-rose-500"
                  onClick={handleUpload}
                >
                  Validate & Upload
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1 rounded-full border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                  onClick={handleTemplateDownload}
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  Template
                </Button>
              </div>
              <div className="rounded-3xl bg-[#FFF1F2] p-4 text-sm text-[#9D174D]">
                Files never leave the browser until validated. We log every import with a checksum.
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Column guide
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {importColumns.map((column) => (
                <div
                  key={column.key}
                  className="rounded-3xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {column.label}
                    </p>
                    <Badge className="rounded-full bg-rose-100 text-rose-700">
                      {column.key}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#475467]">{column.description}</p>
                  <p className="text-sm text-[#94A3B8]">Sample: {column.sample}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
          <CardHeader className="p-0 flex flex-wrap items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-rose-500" />
            <CardTitle className="text-2xl text-[#0F172A]">Import checklist</CardTitle>
          </CardHeader>
          <CardContent className="mt-4 space-y-2 p-0 text-[#475467]">
            <p>• Use CSV UTF-8 encoding with comma separators.</p>
            <p>• Keep column headers exactly as shown in the guide above.</p>
            <p>• Flag captain candidates with TRUE to trigger rule reminders.</p>
            <p>• Upload limit: 1,000 players per file.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImportPlayers;