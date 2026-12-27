import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScanBarcode, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface BarcodeScannerMockProps {
  onScan: (barcode: string) => void;
  onValid?: (barcode: string) => void;
  onInvalid?: (barcode: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

type ScanStatus = 'idle' | 'scanning' | 'valid' | 'invalid';

export default function BarcodeScannerMock({
  onScan,
  onValid,
  onInvalid,
  placeholder,
  autoFocus = true,
  disabled = false,
  className = '',
}: BarcodeScannerMockProps) {
  const { t } = useTranslation();
  const [inputValue, setInputValue] = useState('');
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [lastScanned, setLastScanned] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-focus on mount
  useEffect(() => {
    if (autoFocus && inputRef.current && !disabled) {
      inputRef.current.focus();
    }
  }, [autoFocus, disabled]);

  // Clear status after animation
  useEffect(() => {
    if (status === 'valid' || status === 'invalid') {
      const timer = setTimeout(() => {
        setStatus('idle');
        setInputValue('');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const validateBarcode = (code: string): boolean => {
    // Spanish CN (Código Nacional) is 6 digits
    // EAN-13 is 13 digits
    // We accept 6-13 digits for flexibility
    const cleaned = code.trim();
    return /^\d{6,13}$/.test(cleaned);
  };

  const handleScan = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;

    setStatus('scanning');
    setLastScanned(trimmed);

    // Simulate scanning delay
    timeoutRef.current = setTimeout(() => {
      const isValid = validateBarcode(trimmed);
      
      if (isValid) {
        setStatus('valid');
        onScan(trimmed);
        onValid?.(trimmed);
      } else {
        setStatus('invalid');
        onInvalid?.(trimmed);
      }
    }, 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Barcode scanners typically send Enter after the code
    if (e.key === 'Enter') {
      e.preventDefault();
      handleScan(inputValue);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow digits
    if (/^\d*$/.test(value)) {
      setInputValue(value);
    }
  };

  const handleManualScan = () => {
    if (inputValue.trim()) {
      handleScan(inputValue);
    }
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'scanning':
        return {
          borderColor: 'border-clinical-blue',
          bgColor: 'bg-blue-50',
          icon: <Loader2 size={18} className="text-clinical-blue animate-spin" />,
          message: t('scanner.scanning', 'Escanejant...'),
        };
      case 'valid':
        return {
          borderColor: 'border-farma-green',
          bgColor: 'bg-green-50',
          icon: <CheckCircle size={18} className="text-farma-green" />,
          message: t('scanner.valid', 'Codi vàlid'),
        };
      case 'invalid':
        return {
          borderColor: 'border-alert-red',
          bgColor: 'bg-red-50',
          icon: <XCircle size={18} className="text-alert-red" />,
          message: t('scanner.invalid', 'Codi no vàlid'),
        };
      default:
        return {
          borderColor: 'border-gray-300',
          bgColor: 'bg-white',
          icon: <ScanBarcode size={18} className="text-gray-400" />,
          message: null,
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
        <ScanBarcode size={14} />
        {t('scanner.label', 'Escàner de codis de barres')}
      </label>

      <div className={`relative ${statusConfig.bgColor} rounded-lg border-2 ${statusConfig.borderColor} transition-all`}>
        <div className="flex items-center">
          <div className="pl-3 text-gray-400">
            {statusConfig.icon}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled || status === 'scanning'}
            placeholder={placeholder || t('scanner.placeholder', 'Escaneja o introdueix CN/EAN...')}
            className="flex-1 px-3 py-2.5 bg-transparent text-sm font-mono focus:outline-none disabled:opacity-50"
            aria-label={t('scanner.ariaLabel', 'Entrada de codi de barres')}
            autoComplete="off"
          />
          <button
            onClick={handleManualScan}
            disabled={disabled || !inputValue.trim() || status === 'scanning'}
            className="px-4 py-2.5 bg-farma-green text-white text-sm font-medium rounded-r-md hover:bg-farma-green-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label={t('scanner.scanButton', 'Escanejar')}
          >
            {t('scanner.scan', 'Escanejar')}
          </button>
        </div>
      </div>

      {/* Status message */}
      {statusConfig.message && (
        <div className={`flex items-center gap-2 text-xs font-medium ${
          status === 'valid' ? 'text-farma-green' :
          status === 'invalid' ? 'text-alert-red' :
          'text-clinical-blue'
        }`}>
          {statusConfig.icon}
          <span>{statusConfig.message}</span>
          {lastScanned && (
            <span className="font-mono text-gray-500 ml-2">
              ({lastScanned})
            </span>
          )}
        </div>
      )}

      {/* Helper text */}
      <p className="text-xs text-gray-400">
        {t('scanner.help', 'Format acceptat: CN (6 dígits) o EAN-13 (13 dígits). Prem Enter o fes clic a "Escanejar".')}
      </p>
    </div>
  );
}
