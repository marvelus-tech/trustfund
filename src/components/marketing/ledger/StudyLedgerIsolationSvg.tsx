export function StudyLedgerIsolationSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 214" className={className} role="img" aria-label="Study vaults isolated per brand">
      <defs>
        <marker id="ledger-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path
            d="M1 1l7 4-7 4"
            fill="none"
            stroke="#5F6670"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
      <g fontFamily="var(--font-mono)" fontSize="10.5" letterSpacing="0.6">
        <rect x="1" y="14" width="104" height="52" rx="9" fill="#FBFAF7" stroke="#E1DCD2" />
        <text x="14" y="35" fill="#5F6670">
          BRAND A
        </text>
        <text x="14" y="53" fill="#111418" fontSize="12">
          $300.00
        </text>
        <rect x="1" y="118" width="104" height="52" rx="9" fill="#FBFAF7" stroke="#E1DCD2" />
        <text x="14" y="139" fill="#5F6670">
          BRAND B
        </text>
        <text x="14" y="157" fill="#111418" fontSize="12">
          $150.00
        </text>
        <path d="M107 40 H150" stroke="#5F6670" strokeWidth="1.2" markerEnd="url(#ledger-arr)" />
        <path d="M107 144 H150" stroke="#5F6670" strokeWidth="1.2" markerEnd="url(#ledger-arr)" />
        <rect x="156" y="6" width="160" height="68" rx="10" fill="#fff" stroke="#0F7A4A" strokeWidth="1.3" />
        <text x="170" y="27" fill="#0F7A4A">
          STUDY A, VAULT PDA
        </text>
        <text x="170" y="46" fill="#111418" fontSize="12">
          7xK9…m3Qp
        </text>
        <text x="170" y="63" fill="#5F6670">
          $300.00 HELD
        </text>
        <rect x="156" y="110" width="160" height="68" rx="10" fill="#fff" stroke="#0F7A4A" strokeWidth="1.3" />
        <text x="170" y="131" fill="#0F7A4A">
          STUDY B, VAULT PDA
        </text>
        <text x="170" y="150" fill="#111418" fontSize="12">
          3bR2…k8Ld
        </text>
        <text x="170" y="167" fill="#5F6670">
          $150.00 HELD
        </text>
        <path d="M318 40 H356" stroke="#5F6670" strokeWidth="1.2" markerEnd="url(#ledger-arr)" />
        <path d="M318 144 H356" stroke="#5F6670" strokeWidth="1.2" markerEnd="url(#ledger-arr)" />
        <rect x="362" y="14" width="77" height="52" rx="9" fill="#E4F3EB" />
        <text x="372" y="35" fill="#0F7A4A">
          TESTER
        </text>
        <text x="372" y="53" fill="#0F7A4A" fontSize="12">
          $25.00
        </text>
        <rect x="362" y="118" width="77" height="52" rx="9" fill="#E4F3EB" />
        <text x="372" y="139" fill="#0F7A4A">
          TESTER
        </text>
        <text x="372" y="157" fill="#0F7A4A" fontSize="12">
          $25.00
        </text>
        <path d="M156 92 H316" stroke="#CFC8BA" strokeDasharray="3 4" />
        <rect x="196" y="84" width="80" height="16" rx="4" fill="#fff" stroke="#E1DCD2" />
        <text x="236" y="95.5" textAnchor="middle" fill="#5F6670" fontSize="9">
          ISOLATED
        </text>
        <rect x="120" y="190" width="200" height="22" rx="6" fill="#FBFAF7" stroke="#CFC8BA" strokeDasharray="3 3" />
        <text x="220" y="204.5" textAnchor="middle" fill="#5F6670" fontSize="10">
          NO SHARED POOLED BALANCE
        </text>
      </g>
    </svg>
  );
}