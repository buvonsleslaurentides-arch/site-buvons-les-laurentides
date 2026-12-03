import { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, ChevronDown, Image, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';
import * as XLSX from 'xlsx';

type ExportFormat = 'xlsx' | 'csv';

interface Notification {
  type: 'success' | 'error' | null;
  message: string;
}

const BASE_URL = window.location.origin;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-CA');
}

function getPublicUrl(slug: string): string {
  return `${BASE_URL}/producteurs/${slug}`;
}

function getCategories(types: string[]): string {
  return types.join(', ');
}

const COLUMNS_BASE = [
  'ID', 'Nom', 'Slug', 'URL publique', 'Catégorie', 'Ville', 'Région',
  'Adresse', 'Code postal', 'Téléphone', 'Courriel', 'Site web',
  'Facebook', 'Instagram', 'TikTok', 'YouTube',
  'Description courte', 'Description complète',
  'Latitude', 'Longitude', 'Statut', 'Date de création', 'Date de mise à jour',
];

const COLUMNS_MEDIA = ['Logo', 'Image principale', 'Galerie'];

function buildRows(producers: Producer[], includeMedia: boolean) {
  return producers.map(p => {
    const row: Record<string, string | number> = {
      'ID': p.id,
      'Nom': p.name,
      'Slug': p.slug,
      'URL publique': getPublicUrl(p.slug),
      'Catégorie': getCategories(p.producer_types || []),
      'Ville': p.city || '',
      'Région': '',
      'Adresse': p.address || '',
      'Code postal': '',
      'Téléphone': p.phone || '',
      'Courriel': '',
      'Site web': p.website || '',
      'Facebook': '',
      'Instagram': '',
      'TikTok': '',
      'YouTube': '',
      'Description courte': '',
      'Description complète': p.description || '',
      'Latitude': p.latitude,
      'Longitude': p.longitude,
      'Statut': p.active ? 'Actif' : 'Inactif',
      'Date de création': p.created_at ? formatDate(p.created_at) : '',
      'Date de mise à jour': p.updated_at ? formatDate(p.updated_at) : '',
    };

    if (includeMedia) {
      row['Logo'] = p.logo_url || '';
      row['Image principale'] = p.photos_etablissement?.[0] || '';
      row['Galerie'] = [
        ...(p.photos_etablissement || []),
        ...(p.photos_produits || []),
      ].join(', ');
    }

    return row;
  });
}

function generateExcel(producers: Producer[], includeMedia: boolean) {
  const rows = buildRows(producers, includeMedia);
  const headers = includeMedia ? [...COLUMNS_BASE, ...COLUMNS_MEDIA] : COLUMNS_BASE;

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });

  // Bold header row
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let col = range.s.c; col <= range.e.c; col++) {
    const addr = XLSX.utils.encode_cell({ r: 0, c: col });
    if (ws[addr]) {
      ws[addr].s = { font: { bold: true } };
    }
  }

  // Make URL columns clickable hyperlinks
  const urlColumns = ['URL publique', 'Site web', 'Facebook', 'Instagram', 'TikTok', 'YouTube'];
  if (includeMedia) urlColumns.push('Logo', 'Image principale');

  for (const colName of urlColumns) {
    const colIdx = headers.indexOf(colName);
    if (colIdx === -1) continue;
    for (let row = 1; row <= rows.length; row++) {
      const addr = XLSX.utils.encode_cell({ r: row, c: colIdx });
      const cell = ws[addr];
      if (cell && cell.v && String(cell.v).startsWith('http')) {
        cell.l = { Target: String(cell.v), Tooltip: String(cell.v) };
      }
    }
  }

  // Auto-width columns
  const colWidths = headers.map(h => {
    const maxLen = rows.reduce((max, row) => {
      const val = String(row[h] || '');
      const firstLine = val.split('\n')[0];
      return Math.max(max, firstLine.length);
    }, h.length);
    return { wch: Math.min(maxLen + 2, 60) };
  });
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Producteurs');

  const today = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `producteurs-${today}.xlsx`, { bookSST: true });
}

function generateCSV(producers: Producer[], includeMedia: boolean) {
  const rows = buildRows(producers, includeMedia);
  if (rows.length === 0) return;

  const headers = includeMedia ? [...COLUMNS_BASE, ...COLUMNS_MEDIA] : COLUMNS_BASE;
  const BOM = '\uFEFF';

  const escapeCSV = (val: string | number): string => {
    const str = String(val);
    if (str.includes(';') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCSV).join(';'),
    ...rows.map(row => headers.map(h => escapeCSV(row[h] ?? '')).join(';'))
  ];

  const csvContent = BOM + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `producteurs-${today}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ExportProducers() {
  const [open, setOpen] = useState(false);
  const [includeMedia, setIncludeMedia] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notification, setNotification] = useState<Notification>({ type: null, message: '' });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (notification.type) {
      const timer = setTimeout(() => setNotification({ type: null, message: '' }), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleExport = async (format: ExportFormat) => {
    setOpen(false);
    setExporting(true);
    setNotification({ type: null, message: '' });

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');

      const role = user.app_metadata?.role;
      if (role !== 'admin' && role !== 'superadmin') {
        throw new Error('403 Forbidden — Accès réservé aux administrateurs');
      }

      const { data, error } = await supabase
        .from('producers')
        .select('*')
        .is('deleted_at', null)
        .order('name');

      if (error) throw error;

      const producers = (data || []) as Producer[];

      if (producers.length === 0) {
        throw new Error('Aucun producteur à exporter');
      }

      if (format === 'xlsx') {
        generateExcel(producers, includeMedia);
      } else {
        generateCSV(producers, includeMedia);
      }

      setNotification({ type: 'success', message: `Export ${format.toUpperCase()} téléchargé avec succès` });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erreur lors de l\'export' });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        disabled={exporting}
        className="flex items-center gap-2 px-5 py-3 bg-white border-2 border-gray-200 hover:border-[#6B9299] text-gray-700 font-semibold rounded-lg transition-all duration-200 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {exporting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-[#6B9299]" />
            <span className="text-sm">Génération de l'export...</span>
          </>
        ) : (
          <>
            <Download className="w-5 h-5" />
            <span>Exporter</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100">
            <label className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition">
              <input
                type="checkbox"
                checked={includeMedia}
                onChange={(e) => setIncludeMedia(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#6B9299] focus:ring-[#6B9299]"
              />
              <Image className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700 font-medium">Inclure les médias</span>
            </label>
          </div>

          <div className="p-2">
            <button
              onClick={() => handleExport('xlsx')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#6B9299]/10 transition-colors text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition">
                <FileSpreadsheet className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Exporter en Excel (.xlsx)</p>
                <p className="text-xs text-gray-500">Format compatible Excel, Google Sheets</p>
              </div>
            </button>

            <button
              onClick={() => handleExport('csv')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#6B9299]/10 transition-colors text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition">
                <FileText className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Exporter en CSV (.csv)</p>
                <p className="text-xs text-gray-500">Format universel, Airtable, Mailchimp</p>
              </div>
            </button>
          </div>
        </div>
      )}

      {notification.type && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg border ${
            notification.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}
    </div>
  );
}
