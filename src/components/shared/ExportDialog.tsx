import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useExportStore } from '../../app/store';
import { exportStudentLogs, exportStudentLogsCSV } from '../../lib/actionLogger';
import { readReflection } from '../../lib/reflection';
import { courseLabelForRole } from '../../lib/courseLabel';
import { X, Download, FileJson, FileSpreadsheet, Loader2, CheckCircle } from 'lucide-react';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportDialog({ isOpen, onClose }: ExportDialogProps) {
  const { t } = useTranslation();
  const { studentId, studentName, role } = useAuthStore();
  const { exportFormat, setExportFormat } = useExportStore();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [anonymized, setAnonymized] = useState(true);
  const dialogRef = useDialogA11y(isOpen, onClose);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (exportFormat === 'json') {
        await exportStudentLogs(studentId, anonymized ? undefined : studentName, courseLabelForRole(role), {
          anonymized,
          reflection: readReflection(studentId),
        });
      } else {
        await exportStudentLogsCSV(studentId);
      }
      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error exportant logs:', error);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2
            id="export-dialog-title"
            className="text-lg font-semibold text-gray-900 flex items-center gap-2"
          >
            <Download size={20} className="text-farma-green" />
            {t('export.title')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
            <p className="font-semibold mb-1">{t('export.projectTitle')}</p>
            <p className="text-xs">
              {t('export.projectNote')}
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              {t('export.studentInfo')}
            </label>
            <div className="bg-gray-50 rounded-md p-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('export.nameLabel')}</span>
                <span className="font-medium text-gray-900">{anonymized ? '—' : studentName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('export.idLabel')}</span>
                <span className="font-mono text-xs text-gray-700">{studentId}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              {t('export.format')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setExportFormat('json')}
                className={`
                  flex items-center gap-3 p-3 rounded-md border-2 transition-all
                  ${exportFormat === 'json'
                    ? 'border-farma-green bg-green-50 text-farma-green'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'}
                `}
                aria-pressed={exportFormat === 'json'}
              >
                <FileJson size={20} />
                <div className="text-left">
                  <div className="font-medium text-sm">JSON</div>
                  <div className="text-xs text-gray-500">{t('export.jsonFormat')}</div>
                </div>
              </button>

              <button
                onClick={() => setExportFormat('csv')}
                className={`
                  flex items-center gap-3 p-3 rounded-md border-2 transition-all
                  ${exportFormat === 'csv'
                    ? 'border-farma-green bg-green-50 text-farma-green'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'}
                `}
                aria-pressed={exportFormat === 'csv'}
              >
                <FileSpreadsheet size={20} />
                <div className="text-left">
                  <div className="font-medium text-sm">CSV</div>
                  <div className="text-xs text-gray-500">{t('export.csvFormat')}</div>
                </div>
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={anonymized}
              onChange={(e) => setAnonymized(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-farma-green"
            />
            <span>
              <span className="block font-semibold">{t('export.anonymizedLabel')}</span>
              <span className="block text-[11px] text-gray-500">{t('export.anonymizedHint')}</span>
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            disabled={isExporting}
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || exportSuccess}
            className={`
              flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all
              ${exportSuccess
                ? 'bg-green-600 text-white'
                : 'bg-farma-green text-white hover:bg-green-700'}
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {isExporting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {t('common.exporting')}
              </>
            ) : exportSuccess ? (
              <>
                <CheckCircle size={16} />
                {t('common.exported')}
              </>
            ) : (
              <>
                <Download size={16} />
                {t('common.export')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
