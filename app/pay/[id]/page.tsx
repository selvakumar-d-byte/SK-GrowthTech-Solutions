import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import Navbar from "@/components/Navbar";
import CopyButton from "@/components/CopyButton";
import { createClient } from "@/lib/supabase/server";
import { submitPayment } from "@/app/pay/actions";
import { paymentRef, upiLink } from "@/lib/upi";
import { fmtLong } from "@/lib/task-ui";
import { SITE } from "@/lib/site";

export const metadata = { title: "Pay program fee", robots: { index: false, follow: false } };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3 last:border-0">
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase tracking-widest text-gray-400">{label}</div>
        <div className="mt-0.5 break-all font-semibold">{value}</div>
      </div>
      <CopyButton text={value} />
    </div>
  );
}

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/pay/${id}`);

  const { data: app } = await supabase
    .from("applications")
    .select("id, status, payment_status, internships(title, fee)")
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();
  if (!app) notFound();
  const a: any = app;
  const fee: number = a.internships?.fee ?? SITE.fee;

  const { data: latestRows } = await supabase
    .from("payments")
    .select("utr, amount, status, reject_reason, submitted_at, reviewed_at")
    .eq("application_id", id)
    .order("submitted_at", { ascending: false })
    .limit(1);
  const latest: any = latestRows?.[0];

  const Shell = ({ children }: { children: React.ReactNode }) => (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-gray-500">← Dashboard</Link>
        <h1 className="mt-2 text-3xl font-extrabold">Program fee</h1>
        <p className="mt-1 text-gray-600">{a.internships?.title}</p>
        {children}
      </main>
    </>
  );

  if (a.status === "rejected") {
    return (
      <Shell>
        <p className="mt-6 rounded-2xl border border-gray-200 p-6 text-gray-700">
          This application was not approved. If you have already paid, we will refund you as per our{" "}
          <Link href="/refund" className="font-semibold text-[#3d6b12] underline">
            Refund Policy
          </Link>
          . For help, contact us at {SITE.email} or on WhatsApp {SITE.phone}.
        </p>
      </Shell>
    );
  }

  if (a.payment_status === "verified") {
    return (
      <Shell>
        <div className="mt-6 rounded-2xl border border-[#c5e8a0] bg-[#f4fbea] p-6">
          <div className="text-lg font-bold text-[#2f6b0f]">Payment received</div>
          <p className="mt-1 text-sm text-gray-700">
            Thank you. Your payment of ₹{fee} has been verified.
            {latest?.utr ? ` UTR: ${latest.utr}.` : ""}
            {a.status === "pending" ? " Your application is now under review." : ""}
          </p>
          {a.status === "approved" ? (
            <Link href={`/program/${id}`} className="mt-5 inline-block rounded-full bg-[#7ed03b] px-6 py-3 font-bold">
              Open program
            </Link>
          ) : (
            <Link href="/dashboard" className="mt-5 inline-block rounded-full border border-gray-300 bg-white px-6 py-3 font-bold">
              Back to dashboard
            </Link>
          )}
        </div>
      </Shell>
    );
  }

  if (a.payment_status === "submitted") {
    return (
      <Shell>
        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <div className="text-lg font-bold text-blue-800">Payment proof received</div>
          <p className="mt-1 text-sm text-gray-700">
            We are verifying your payment. This page will show Payment received once it is confirmed.
          </p>
          {latest && (
            <p className="mt-3 text-sm text-gray-600">
              UTR {latest.utr} · sent {fmtLong(latest.submitted_at)}
            </p>
          )}
          <Link href="/dashboard" className="mt-5 inline-block rounded-full border border-gray-300 bg-white px-6 py-3 font-bold">
            Back to dashboard
          </Link>
        </div>
      </Shell>
    );
  }

  if (!SITE.upiId) {
    return (
      <Shell>
        <p className="mt-6 rounded-2xl border border-gray-200 p-6 text-gray-700">
          Payments are not open yet. Please contact us at {SITE.email} or on WhatsApp {SITE.phone}.
        </p>
      </Shell>
    );
  }

  const ref = paymentRef(id);
  const link = upiLink({ pa: SITE.upiId, pn: SITE.upiName, am: fee, tn: ref });
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 360, errorCorrectionLevel: "M" });
  const rejected = latest?.status === "rejected";

  return (
    <Shell>
      {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {ok && <p className="mt-5 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}
      {rejected && (
        <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Your last payment proof (UTR {latest.utr}) could not be verified: {latest.reject_reason}. Please check and pay
          again, then submit the new UTR.
        </p>
      )}

      <p className="mt-5 text-sm text-gray-600">
        {a.status === "approved"
          ? "Your application is approved. Pay the program fee to get your tasks unlocked."
          : "Pay the program fee to complete your application. We verify your payment and approve your application."}
      </p>

      <div className="mt-5 rounded-2xl border border-gray-200 p-6">
        <div className="text-sm font-semibold uppercase tracking-widest text-gray-500">Amount to pay</div>
        <div className="mt-1 text-4xl font-extrabold">₹{fee}</div>
      </div>

      <section className="mt-6 rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold">Step 1. Pay with UPI</h2>

        <div className="mt-4 md:hidden">
          <a
            href={link}
            className="block rounded-full bg-[#7ed03b] px-6 py-4 text-center text-lg font-bold shadow-lg shadow-[#7ed03b]/30"
          >
            Pay ₹{fee} with UPI app
          </a>
          <p className="mt-2 text-center text-xs text-gray-500">
            Opens GPay, PhonePe, Paytm or any UPI app on this phone.
          </p>
        </div>

        <div className="mt-4 hidden items-center gap-6 md:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="UPI QR code" width={200} height={200} className="rounded-xl border border-gray-200 p-2" />
          <div className="text-sm leading-relaxed text-gray-700">
            <p className="font-semibold">Scan with your phone</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Open any UPI app on your phone.</li>
              <li>Scan this QR code.</li>
              <li>Check that the amount is ₹{fee} and pay.</li>
            </ol>
          </div>
        </div>

        <div className="mt-5">
          <div className="text-xs font-semibold uppercase tracking-widest text-gray-400">
            Button or QR not working? Pay manually
          </div>
          <div className="mt-2 rounded-xl border border-gray-200 px-4">
            <Row label="UPI ID" value={SITE.upiId} />
            <Row label="Amount" value={String(fee)} />
            <Row label="Payment note" value={ref} />
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Payee name: {SITE.upiName}. Pay only ₹{fee} to this UPI ID. We never ask for your UPI PIN or OTP.
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold">Step 2. Submit your UTR</h2>
        <p className="mt-1 text-sm text-gray-600">
          After paying, open the payment in your UPI app and copy the 12-digit UTR (also called UPI Ref ID or reference
          number).
        </p>
        <form action={submitPayment} className="mt-4 space-y-3">
          <input type="hidden" name="application_id" value={id} />
          <input
            name="utr"
            required
            inputMode="numeric"
            pattern="\d{12}"
            maxLength={12}
            placeholder="12-digit UTR, e.g. 412345678901"
            title="Enter the 12-digit UTR number"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]"
          />
          <button className="w-full rounded-full bg-[#111] px-8 py-3 font-bold text-white sm:w-auto">
            Submit payment proof
          </button>
        </form>
        <p className="mt-4 text-xs text-gray-500">
          We verify payments manually. See our{" "}
          <Link href="/refund" className="font-semibold text-[#3d6b12] underline">
            Refund Policy
          </Link>
          .
        </p>
      </section>
    </Shell>
  );
}