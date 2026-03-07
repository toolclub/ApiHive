// Certificate manager stub - extends as needed
export interface CertConfig {
  certPath?: string
  keyPath?: string
  passphrase?: string
}

export class CertManager {
  private certs: Map<string, CertConfig> = new Map()

  set(domain: string, cert: CertConfig): void {
    this.certs.set(domain, cert)
  }

  get(domain: string): CertConfig | undefined {
    return this.certs.get(domain)
  }

  remove(domain: string): void {
    this.certs.delete(domain)
  }

  list(): Array<{ domain: string; cert: CertConfig }> {
    return Array.from(this.certs.entries()).map(([domain, cert]) => ({ domain, cert }))
  }
}

export const certManager = new CertManager()
