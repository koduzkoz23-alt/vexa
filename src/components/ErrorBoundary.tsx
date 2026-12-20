import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Beklenmeyen bir uygulama hatası oluştu.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Vexa ErrorBoundary caught error:', error, info);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyDetail = 'Uygulama beklenmeyen bir durumla karşılaştı. Sayfayı yenileyerek devam edebilirsiniz.';
    try {
      const parsed = JSON.parse(this.state.errorMessage) as {
        error?: string;
        operationType?: string;
      };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Quota exceeded')) {
          friendlyDetail =
            'Günlük ücretsiz veritabanı kullanım kotasına ulaşıldı. Kota ertesi gün yenilenecektir.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          friendlyDetail =
            'Bulut veritabanı erişim yetkisi doğrulanamadı. Oturumunuzu kontrol edip sayfayı yenileyin.';
        }
      }
    } catch {
      // Keep default friendly Turkish message
    }

    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-black px-6 text-zinc-100">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121216] p-6 shadow-2xl space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-base font-semibold text-white">Bir sorun oluştu</h1>
            <p className="text-xs leading-relaxed text-zinc-400">{friendlyDetail}</p>
          </div>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sayfayı yenile</span>
          </button>
        </div>
      </div>
    );
  }
}
