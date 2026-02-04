import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  Search,
  Receipt,
  FileText,
  FileSpreadsheet,
  Download,
  History,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

type DocType = 'receipt' | 'invoice' | 'statement';

interface DocumentItem {
  id: string;
  type: DocType;
  fileName: string;
  vendor: string;
  date: string;
  total: number;
  category: string;
}

interface AuditEntry {
  id: string;
  action: 'viewed' | 'downloaded' | 'uploaded';
  documentName: string;
  date: string;
  user?: string;
}

const DOC_TYPES: Record<DocType, typeof Receipt> = {
  receipt: Receipt,
  invoice: FileText,
  statement: FileSpreadsheet,
};

const MOCK_DOCS: DocumentItem[] = [
  { id: '1', type: 'receipt', fileName: 'amazon_jan15.pdf', vendor: 'Amazon', date: '2025-01-15', total: 67.42, category: 'Shopping' },
  { id: '2', type: 'receipt', fileName: 'whole_foods_jan14.pdf', vendor: 'Whole Foods', date: '2025-01-14', total: 124.88, category: 'Food' },
  { id: '3', type: 'receipt', fileName: 'delta_jan10.pdf', vendor: 'Delta', date: '2025-01-10', total: 340.00, category: 'Travel' },
  { id: '4', type: 'invoice', fileName: 'acme_inv_1234.pdf', vendor: 'Acme Corp', date: '2025-01-10', total: 1250, category: 'Business' },
  { id: '5', type: 'statement', fileName: 'chase_jan.pdf', vendor: 'Chase', date: '2025-01-31', total: 0, category: 'Banking' },
  { id: '6', type: 'receipt', fileName: 'uber_jan08.pdf', vendor: 'Uber', date: '2025-01-08', total: 28.50, category: 'Travel' },
];

const MOCK_AUDIT: AuditEntry[] = [
  { id: 'a1', action: 'downloaded', documentName: 'amazon_jan15.pdf', date: '2025-02-01T14:32:00', user: 'You' },
  { id: 'a2', action: 'viewed', documentName: 'chase_jan.pdf', date: '2025-02-01T10:15:00', user: 'You' },
  { id: 'a3', action: 'uploaded', documentName: 'whole_foods_jan14.pdf', date: '2025-01-14T18:22:00', user: 'You' },
];

const MONTHS = [
  'All months',
  'January 2025',
  'December 2024',
  'November 2024',
];

const CATEGORIES = ['All categories', 'Shopping', 'Food', 'Travel', 'Business', 'Banking'];

const TOTAL_FILTERS = [
  { value: 'any', label: 'Any total' },
  { value: 'under50', label: 'Under $50' },
  { value: '50-200', label: '$50 – $200' },
  { value: '200+', label: '$200+' },
];

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('All months');
  const [vendorFilter, setVendorFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [totalFilter, setTotalFilter] = useState('any');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredDocs = useMemo(() => {
    return MOCK_DOCS.filter((doc) => {
      const q = searchQuery.toLowerCase();
      if (q && !doc.vendor.toLowerCase().includes(q) && !doc.category.toLowerCase().includes(q) && !doc.fileName.toLowerCase().includes(q)) return false;
      if (monthFilter !== 'All months') {
        const docMonth = formatDate(doc.date, 'MMMM yyyy');
        if (docMonth !== monthFilter) return false;
      }
      if (vendorFilter && doc.vendor !== vendorFilter) return false;
      if (categoryFilter !== 'All categories' && doc.category !== categoryFilter) return false;
      if (totalFilter === 'under50' && doc.total >= 50) return false;
      if (totalFilter === '50-200' && (doc.total < 50 || doc.total > 200)) return false;
      if (totalFilter === '200+' && doc.total < 200) return false;
      return true;
    });
  }, [searchQuery, monthFilter, vendorFilter, categoryFilter, totalFilter]);

  const vendors = useMemo(() => Array.from(new Set(MOCK_DOCS.map((d) => d.vendor))).sort(), []);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filteredDocs.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredDocs.map((d) => d.id)));
  };

  const handleDownloadSelected = () => {
    if (selectedIds.size === 0) return;
    // Placeholder: in real app would trigger download
    setSelectedIds(new Set());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 -mt-8 pb-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Documents</h1>
        <p className="text-muted-foreground mt-1">
          A searchable receipt, invoice, and statement library.
        </p>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            Filter documents
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="e.g. Show me all receipts for Travel in Jan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={vendorFilter || 'all'} onValueChange={(v) => setVendorFilter(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All vendors</SelectItem>
                {vendors.map((v) => (
                  <SelectItem key={v} value={v}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={totalFilter} onValueChange={setTotalFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Total" />
              </SelectTrigger>
              <SelectContent>
                {TOTAL_FILTERS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Document list + Download selected */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base font-medium">Documents</CardTitle>
          {selectedIds.size > 0 && (
            <Button className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm" onClick={handleDownloadSelected}>
              <Download className="h-4 w-4" />
              Download selected ({selectedIds.size})
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {filteredDocs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center rounded-lg border border-dashed border-border bg-muted/20">
              <FolderOpen className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground">No documents match your filters.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 pb-3 border-b border-border">
                <input
                  type="checkbox"
                  checked={filteredDocs.length > 0 && selectedIds.size === filteredDocs.length}
                  onChange={selectAll}
                  className="h-4 w-4 rounded border-border"
                />
                <span className="text-xs text-muted-foreground">Select all on page</span>
              </div>
              <ul className="divide-y divide-border">
                {filteredDocs.map((doc) => {
                  const Icon = DOC_TYPES[doc.type];
                  return (
                    <li key={doc.id}>
                      <label className="flex items-center gap-4 py-3 cursor-pointer hover:bg-muted/30 rounded-md px-2 -mx-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(doc.id)}
                          onChange={() => toggleSelect(doc.id)}
                          className="h-4 w-4 rounded border-border shrink-0"
                        />
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{doc.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.vendor} · {formatDate(doc.date)} {doc.category && `· ${doc.category}`}
                          </p>
                        </div>
                        {doc.total > 0 && (
                          <span className="text-sm font-medium tabular-nums shrink-0">
                            <CurrencyDisplay amount={doc.total} />
                          </span>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </CardContent>
      </Card>

      {/* Audit trail + Retention settings */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Audit trail */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              Audit trail
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Recent views, downloads, and uploads.
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {MOCK_AUDIT.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-2 py-2 text-sm border-b border-border last:border-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{entry.documentName}</p>
                    <p className="text-xs text-muted-foreground">
                      {entry.action} {entry.user && `by ${entry.user}`} · {formatDate(entry.date, 'MMM d, h:mm a')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Retention settings */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              Retention settings
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              How long to keep documents and when to auto-delete.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Keep documents for</label>
              <Select defaultValue="7">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 year</SelectItem>
                  <SelectItem value="3">3 years</SelectItem>
                  <SelectItem value="7">7 years (tax)</SelectItem>
                  <SelectItem value="10">10 years</SelectItem>
                  <SelectItem value="forever">Indefinitely</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Auto-delete after</label>
              <p className="text-xs text-muted-foreground mb-2">
                Documents older than the retention period can be automatically removed.
              </p>
              <Select defaultValue="off">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="off">Off (manual only)</SelectItem>
                  <SelectItem value="30">30 days after retention</SelectItem>
                  <SelectItem value="90">90 days after retention</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
