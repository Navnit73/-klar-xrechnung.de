import Link from "next/link";

export function Logo({ linked = true }: { linked?: boolean }) {
  const inner = (
    <>
      <svg
        className="brand-mark"
        viewBox="0 0 38 38"
        role="img"
        aria-label="KlarRechnung Logo"
      >
        <rect width="38" height="38" rx="10" fill="#0C2340" />
        <path
          d="M11.5 10.5h9.2l5.8 5.8v11.2h-15z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 22.6l3.2 3.1 6.2-7.1"
          fill="none"
          stroke="#43BF91"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        <span className="brand-name">KlarRechnung</span>
        <span className="brand-tag">E-Rechnung. Klar. Sicher.</span>
      </span>
    </>
  );

  if (!linked) {
    return <span className="brand">{inner}</span>;
  }
  return (
    <Link className="brand" href="/">
      {inner}
    </Link>
  );
}
