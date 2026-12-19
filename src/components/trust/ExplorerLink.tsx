import { explorerAccountUrl, explorerTxUrl } from "@/lib/explorer";

type AccountProps = {
  kind: "account";
  address: string;
  label?: string;
  className?: string;
};

type TxProps = {
  kind: "tx";
  signature: string;
  label?: string;
  className?: string;
};

export type ExplorerLinkProps = AccountProps | TxProps;

export function ExplorerLink(props: ExplorerLinkProps) {
  const href =
    props.kind === "tx"
      ? explorerTxUrl(props.signature)
      : explorerAccountUrl(props.address);
  const text =
    props.label ??
    (props.kind === "tx"
      ? `View transaction ${props.signature.slice(0, 8)}…`
      : `View account ${props.address.slice(0, 8)}…`);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={`text-sm text-tf-accent hover:underline focus-tf rounded ${props.className ?? ""}`}
    >
      {text}
    </a>
  );
}