import { useState } from "react";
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
      showError("Please attach a CSV before uploading.");
      return;
    }
    showSuccess("Upload queued. Validation report arriving shortly.");
  };

  return (
    <div className="min-h-screen bg-[#FDF2F8] text-[#1F172A]">
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 lg:px-0">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-widest text-rose-500">
            Import lab
          </p>
          <h1 className="text-4xl font-semibold">Bulk players in minutes</h1>
          <p className="text-rose-900/70">
            Validate files before touching production data with instant toast feedback.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="border-none bg-white p-6 shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Upload workspace
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-6 space-y-6 p-0">
              <div className="rounded-[24px] border-2 border-dashed border-rose-200 bg-rose-50 p-6 text-center">
                <p className="text-lg font-semibold text-rose-700">
                  Drag & drop CSV
                </p>
                <p className="text-sm text-rose-500">
                  or browse from your computer
                </p>
                <label
                  htmlFor="player-upload"
                  className="mt-4 inline-flex cursor-pointer rounded-full bg-rose-600 px-5 py-2 text-white hover:bg-rose-500"
                >
                  Browse files
                </label>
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
              </div>
              <div className="flex flex-wrap gap-4">
                <Button
                  className="rounded-full bg-rose-600 px-6 text-white hover:bg-rose-500"
                  onClick={handleUpload}
                >
                  Validate & Upload
                </Button>
                <Button
                  variant="secondary"
                  className="rounded-full border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                  onClick={handleTemplateDownload}
                >
                  Download template
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-white p-6 shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Column guide
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {importColumns.map((column) => (
                <div
                  key={column.key}
                  className="rounded-2xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {column.label}
                    </p>
                    <Badge className="rounded-full bg-rose-100 text-rose-700">
                      {column.key}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500">{column.description}</p>
                  <p className="text-sm text-slate-400">
                    Sample: {column.sample}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default ImportPlayers;