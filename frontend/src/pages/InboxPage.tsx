import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Inbox as InboxIcon,
  FileText,
  Receipt,
  FileSpreadsheet,
  Upload,
  Check,
  Pencil,
  SplitSquareVertical,
  User,
  Zap,
  Link2,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export type InboxStatus = 'processing' | 'needs_info' | 'ready' | 'posted';

export interface InboxLineItem {
  description: string;
  amount: number;
}

export interface InboxItem {
  id: string;
  fileName: string;
  fileType: 'receipt' | 'statement' | 'invoice' | 'csv';
  status: InboxStatus;
  confidence: number; // 0–100
  merchant?: string;
  date?: string;
  total?: number;
  tax?: number;
  lineItems?: InboxLineItem[];
  suggestedCategory?: string;
  suggestedAccount?: string;
  suggestedSplit?: { category: string; amount: number }[];
  linkedTransactionId?: string | null;
}

const STATUS_LABELS: Record<InboxStatus, string> = {
  processing: 'Processing',
  needs_info: 'Needs Info',
  ready: 'Ready',
  posted: 'Posted',
};

const FILE_ICONS = {
  receipt: Receipt,
  statement: FileText,
  invoice: FileText,
  csv: FileSpreadsheet,
};

const MOCK_ITEMS: InboxItem[] = [
  {
    id: '1',
    fileName: 'amazon_receipt_jan15.pdf',
    fileType: 'receipt',
    status: 'ready',
    confidence: 94,
    merchant: 'Amazon',
    date: '2025-01-15',
    total: 67.42,
    tax: 5.92,
    lineItems: [
      { description: 'USB cable', amount: 12.99 },
      { description: 'Desk organizer', amount: 34.50 },
      { description: 'Shipping', amount: 0 },
    ],
    suggestedCategory: 'Shopping',
    suggestedAccount: 'Checking',
    suggestedSplit: [{ category: 'Shopping', amount: 67.42 }],
  },
  {
    id: '2',
    fileName: 'whole_foods_receipt.pdf',
    fileType: 'receipt',
    status: 'processing',
    confidence: 78,
    merchant: 'Whole Foods',
    date: '2025-01-14',
    total: 124.88,
    tax: 0,
  },
  {
    id: '3',
    fileName: 'chase_statement_jan.pdf',
    fileType: 'statement',
    status: 'needs_info',
    confidence: 88,
    date: '2025-01-31',
  },
  {
    id: '4',
    fileName: 'acme_invoice_1234.pdf',
    fileType: 'invoice',
    status: 'posted',
    confidence: 96,
    merchant: 'Acme Corp',
    date: '2025-01-10',
    total: 1250,
    suggestedCategory: 'Business',
    suggestedAccount: 'Checking',
    linkedTransactionId: 'tx-abc',
  },
  {
    id: '5',
    fileName: 'export_jan.csv',
    fileType: 'csv',
    status: 'processing',
    confidence: 0,
  },
];

function StatusBadge({ status, className }: { status: InboxStatus; className?: string }) {
  const styles: Record<InboxStatus, string> = {
    processing: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    needs_info: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
    ready: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    posted: 'bg-muted text-muted-foreground',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        styles[status],
        className
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

function FileTypeIcon({ type }: { type: InboxItem['fileType'] }) {
  const Icon = FILE_ICONS[type];
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
      <Icon className="h-5 w-5 text-muted-foreground" />
    </div>
  );
}

export default function InboxPage() {
  const [items, setItems] = useState<InboxItem[]>(MOCK_ITEMS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<InboxStatus | 'all'>('all');
  const [isDragging, setIsDragging] = useState(false);

  const filteredItems =
    activeTab === 'all'
      ? items
      : items.filter((i) => i.status === activeTab);

  const selectedItem = selectedId ? items.find((i) => i.id === selectedId) : null;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    const newItems: InboxItem[] = files.slice(0, 5).map((f, idx) => ({
      id: `new-${Date.now()}-${idx}`,
      fileName: f.name,
      fileType: f.name.endsWith('.csv') ? 'csv' : 'receipt',
      status: 'processing' as InboxStatus,
      confidence: 0,
    }));
    setItems((prev) => [...newItems, ...prev]);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col h-[calc(100vh-8rem)] min-h-[520px] -mt-4"
    >
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Inbox</h1>
      </div>

      {/* Drag & Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'rounded-xl border-2 border-dashed transition-colors mb-6 flex items-center justify-center gap-3 py-6 px-4',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border bg-muted/30 hover:border-muted-foreground/30 hover:bg-muted/50'
        )}
      >
        <Upload className="h-8 w-8 text-muted-foreground shrink-0" />
        <p className="text-sm text-muted-foreground text-center">
          Drag & drop receipts, statements, invoices, or CSV here — or{' '}
          <button
            type="button"
            className="text-foreground font-medium underline underline-offset-2 hover:no-underline"
            onClick={() => document.getElementById('inbox-file-input')?.click()}
          >
            browse
          </button>
        </p>
        <input
          id="inbox-file-input"
          type="file"
          multiple
          accept=".pdf,.csv,.xlsx,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => {
            const files = e.target.files ? Array.from(e.target.files) : [];
            if (files.length === 0) return;
            const newItems: InboxItem[] = files.slice(0, 5).map((f, idx) => ({
              id: `new-${Date.now()}-${idx}`,
              fileName: f.name,
              fileType: f.name.endsWith('.csv') ? 'csv' : 'receipt',
              status: 'processing' as InboxStatus,
              confidence: 0,
            }));
            setItems((prev) => [...newItems, ...prev]);
            e.target.value = '';
          }}
        />
      </div>

      {/* Tabs + List + Right panel */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as InboxStatus | 'all')}
        className="flex-1 flex flex-col min-h-0"
      >
        <TabsList className="w-fit mb-4 h-9">
          <TabsTrigger value="all" className="text-xs sm:text-sm">
            All
          </TabsTrigger>
          <TabsTrigger value="processing">Processing</TabsTrigger>
          <TabsTrigger value="needs_info">Needs Info</TabsTrigger>
          <TabsTrigger value="ready">Ready</TabsTrigger>
          <TabsTrigger value="posted">Posted</TabsTrigger>
        </TabsList>

        <div className="flex-1 flex gap-4 min-h-0">
          {/* Inbox list */}
          <Card className="flex-1 min-w-0 flex flex-col overflow-hidden border-border">
            <div className="flex-1 overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <InboxIcon className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">No items in this filter.</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {filteredItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          'w-full flex items-center gap-3 rounded-lg p-3 text-left transition-colors',
                          selectedId === item.id
                            ? 'bg-muted'
                            : 'hover:bg-muted/60'
                        )}
                      >
                        <FileTypeIcon type={item.fileType} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {item.fileName}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-xs text-muted-foreground">
                            {item.merchant && <span>{item.merchant}</span>}
                            {item.date && <span>{formatDate(item.date, 'MMM d')}</span>}
                            {item.total != null && (
                              <span className="font-medium text-foreground">
                                <CurrencyDisplay amount={item.total} />
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.confidence > 0 && (
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {item.confidence}%
                            </span>
                          )}
                          <StatusBadge status={item.status} />
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {/* Right panel */}
          <Card className="w-full lg:w-[360px] xl:w-[400px] shrink-0 flex flex-col min-h-0 border-border">
            {selectedItem ? (
              <>
                <CardHeader className="p-4 pb-2 border-b border-border shrink-0">
                  <div className="flex items-start gap-3">
                    <FileTypeIcon type={selectedItem.fileType} />
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base font-semibold truncate">
                        {selectedItem.fileName}
                      </CardTitle>
                      <StatusBadge status={selectedItem.status} className="mt-2" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
                  {/* Extracted data */}
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                      Extracted data
                    </h4>
                    <dl className="space-y-2 text-sm">
                      {selectedItem.merchant && (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">Merchant</dt>
                          <dd className="font-medium">{selectedItem.merchant}</dd>
                        </div>
                      )}
                      {selectedItem.date && (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">Date</dt>
                          <dd>{formatDate(selectedItem.date)}</dd>
                        </div>
                      )}
                      {selectedItem.total != null && (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">Total</dt>
                          <dd>
                            <CurrencyDisplay amount={selectedItem.total} />
                          </dd>
                        </div>
                      )}
                      {selectedItem.tax != null && selectedItem.tax > 0 && (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">Tax</dt>
                          <dd>
                            <CurrencyDisplay amount={selectedItem.tax} />
                          </dd>
                        </div>
                      )}
                      {selectedItem.lineItems && selectedItem.lineItems.length > 0 && (
                        <div className="pt-2">
                          <dt className="text-muted-foreground mb-2 block">Line items</dt>
                          <dd className="space-y-1.5 rounded-md bg-muted/50 p-2 text-xs">
                            {selectedItem.lineItems.map((line, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between gap-2"
                              >
                                <span className="text-foreground truncate">
                                  {line.description}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  <CurrencyDisplay amount={line.amount} />
                                </span>
                              </div>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </section>

                  {/* Suggested category + account */}
                  {(selectedItem.suggestedCategory || selectedItem.suggestedAccount) && (
                    <section>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        Suggested mapping
                      </h4>
                      <div className="space-y-2 rounded-md bg-muted/30 p-3 text-sm">
                        {selectedItem.suggestedCategory && (
                          <p>
                            <span className="text-muted-foreground">Category:</span>{' '}
                            {selectedItem.suggestedCategory}
                          </p>
                        )}
                        {selectedItem.suggestedAccount && (
                          <p>
                            <span className="text-muted-foreground">Account:</span>{' '}
                            {selectedItem.suggestedAccount}
                          </p>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Suggested split */}
                  {selectedItem.suggestedSplit &&
                    selectedItem.suggestedSplit.length > 0 && (
                      <section>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                          Suggested split
                        </h4>
                        <ul className="space-y-1.5 rounded-md bg-muted/30 p-3 text-sm">
                          {selectedItem.suggestedSplit.map((s, idx) => (
                            <li key={idx} className="flex justify-between gap-2">
                              <span>{s.category}</span>
                              <CurrencyDisplay amount={s.amount} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                  {/* Link to transaction */}
                  {selectedItem.linkedTransactionId && (
                    <section>
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Link2 className="h-4 w-4" />
                        Link to transaction
                      </Button>
                    </section>
                  )}
                </CardContent>
                <div className="p-4 pt-0 space-y-2 border-t border-border shrink-0">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="gap-1.5">
                      <Check className="h-4 w-4" />
                      Approve
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Pencil className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <SplitSquareVertical className="h-4 w-4" />
                      Split
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <User className="h-4 w-4" />
                      Mark Personal
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Zap className="h-4 w-4" />
                      Create Rule
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <InboxIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-sm font-medium text-foreground">Select an item</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                  Choose a file from the list to view extracted data and actions.
                </p>
              </div>
            )}
          </Card>
        </div>
      </Tabs>
    </motion.div>
  );
}
