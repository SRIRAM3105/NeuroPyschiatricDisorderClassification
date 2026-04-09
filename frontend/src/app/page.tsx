"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* HERO */}
      <section className="relative bg-gradient-to-b from-white to-blue-50">
        <div className="mx-auto max-w-7xl px-6 py-28 grid lg:grid-cols-2 gap-20 items-center">

          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-4 py-1 text-xs font-medium text-blue-700">
              Research-grade neuroimaging system
            </span>

            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
              Multimodal Neuropsychiatric
              <span className="block text-blue-600">
                Disorder Classification
              </span>
            </h1>

            <p className="max-w-xl text-base md:text-lg text-slate-600">
              A unified platform for structural and functional MRI analysis
              using transformer-based models with explainable brain-region
              attribution.
            </p>

            <div className="flex gap-4 pt-2">
              <Link
                href="/upload"
                className="rounded-md bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 transition"
              >
                Start Analysis
              </Link>

              <button
                type="button"
                className="rounded-md border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                View Sample MRI
              </button>
            </div>
          </div>

          {/* BRAIN GIF */}
          <div className="h-72 rounded-xl bg-white/10 backdrop-blur overflow-hidden relative">

  <img
    src="/placidplace-brain-10813_512.gif"
    alt="Brain Animation"
    className="absolute inset-0 w-full h-full object-cover"
  />

</div>

        </div>
      </section>

     

      {/* PIPELINE */}
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6 space-y-14">
          <h2 className="text-center text-2xl md:text-3xl font-semibold">
            Analysis Pipeline
          </h2>

          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              "MRI Upload & Validation",
              "Preprocessing & Normalization",
              "Multimodal Transformer Inference",
              "Prediction & Explainability",
            ].map((step, i) => (
              <div
                key={step}
                className="rounded-xl border border-slate-200 bg-white p-8"
              >
                <div className="mb-2 text-sm font-semibold text-blue-600">
                  Step {i + 1}
                </div>
                <div className="text-sm font-medium">
                  {step}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PERFORMANCE */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-6 space-y-12 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold">
            Model Performance (Validation)
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              ["Accuracy", "82.6%"],
              ["Precision", "82.4%"],
              ["Recall", "85.3%"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-10"
              >
                <div className="mb-2 text-4xl font-semibold text-blue-600">
                  {value}
                </div>
                <div className="text-sm text-slate-600">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-blue-600 to-purple-600 py-24 text-center text-white">
        <h2 className="mb-6 text-3xl md:text-4xl font-semibold">
          Begin Multimodal MRI Analysis
        </h2>
        <p className="mx-auto mb-10 max-w-xl text-base md:text-lg text-blue-100">
          Designed for research, validation, and clinical translation.
        </p>

        <Link
          href="/upload"
          className="inline-block rounded-md bg-white px-8 py-4 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
        >
          Upload MRI Data
        </Link>
      </section>

    </main>
  );
}