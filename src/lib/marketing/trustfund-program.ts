/** Public Trust Fund program id for marketing explorer links. */
export function getPublicTrustfundProgramId(): string {
  return (
    process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID ??
    process.env.TRUSTFUND_PROGRAM_ID ??
    "HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ"
  );
}

export function shortProgramId(programId: string): string {
  if (programId.length <= 12) return programId;
  return `${programId.slice(0, 8)}…${programId.slice(-4)}`;
}