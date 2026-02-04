import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  Store,
  Repeat,
  Percent,
  Sparkles,
  Download,
  Upload,
  Plus,
  Trash2,
  Check,
  X,
  ArrowRight,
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
import { cn } from '@/lib/utils';

interface MerchantRule {
  id: string;
  merchant: string;
  category: string;
}

interface RecurringItem {
  id: string;
  type: 'subscription' | 'rent' | 'payroll';
  name: string;
  amount?: string;
  frequency: string;
}

interface AllocationRule {
  id: string;
  description: string;
  businessPercent: number;
  personalPercent: number;
}

interface SuggestedRule {
  id: string;
  description: string;
  exampleCount: number;
  proposedRule: string;
}

const CATEGORIES = ['Entertainment', 'Shopping', 'Food', 'Travel', 'Business', 'Utilities', 'Subscriptions', 'Other'];

const MOCK_MERCHANT_RULES: MerchantRule[] = [
  { id: '1', merchant: 'Spotify', category: 'Entertainment' },
  { id: '2', merchant: 'Netflix', category: 'Entertainment' },
  { id: '3', merchant: 'Amazon', category: 'Shopping' },
  { id: '4', merchant: 'Starbucks', category: 'Food' },
];

const MOCK_RECURRING: RecurringItem[] = [
  { id: 'r1', type: 'subscription', name: 'Spotify', amount: '$9.99/mo', frequency: 'Monthly' },
  { id: 'r2', type: 'subscription', name: 'Netflix', amount: '$15.99/mo', frequency: 'Monthly' },
  { id: 'r3', type: 'rent', name: 'Rent', amount: '$1,800/mo', frequency: 'Monthly' },
  { id: 'r4', type: 'payroll', name: 'Payroll deposit', frequency: 'Bi-weekly' },
];

const MOCK_ALLOCATIONS: AllocationRule[] = [
  { id: 'a1', description: 'Internet', businessPercent: 40, personalPercent: 60 },
  { id: 'a2', description: 'Phone', businessPercent: 30, personalPercent: 70 },
];

const MOCK_SUGGESTED: SuggestedRule[] = [
 {
   id: 's1',
   description: 'I noticed 5 similar corrections for Spotify → Entertainment.',
   exampleCount: 5,
   proposedRule: 'Spotify → Entertainment',
 },
 {
   id: 's2',
   description: '3 transactions from "Uber" were categorized as Travel.',
   exampleCount: 3,
   proposedRule: 'Uber → Travel',
 },
];

export default function RulesAutomationPage() {
  const [merchantRules, setMerchantRules] = useState<MerchantRule[]>(MOCK_MERCHANT_RULES);
  const [newMerchant, setNewMerchant] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [suggestedRules, setSuggestedRules] = useState<SuggestedRule[]>(MOCK_SUGGESTED);

  const addMerchantRule = () => {
    const merchant = newMerchant.trim();
    const category = newCategory || CATEGORIES[0];
    if (!merchant) return;
    setMerchantRules((prev) => [...prev, { id: crypto.randomUUID(), merchant, category }]);
    setNewMerchant('');
    setNewCategory('');
  };

  const removeMerchantRule = (id: string) => {
    setMerchantRules((prev) => prev.filter((r) => r.id !== id));
  };

  const acceptSuggestion = (s: SuggestedRule) => {
    setMerchantRules((prev) => {
      const [merchant, category] = s.proposedRule.split(' → ');
      return [...prev, { id: crypto.randomUUID(), merchant: merchant.trim(), category: category.trim() }];
    });
    setSuggestedRules((prev) => prev.filter((r) => r.id !== s.id));
  };

  const dismissSuggestion = (id: string) => {
    setSuggestedRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleExport = () => {
    const data = { merchantRules, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'automation-rules.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 -mt-8 pb-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Automation</h1>
      </div>

      {/* Merchant rules */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Store className="h-4 w-4 text-muted-foreground" />
            Merchant rules
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Map merchants to categories so future transactions are auto-categorized (e.g. Spotify → Entertainment).
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Merchant (e.g. Spotify)"
              value={newMerchant}
              onChange={(e) => setNewMerchant(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMerchantRule()}
              className="w-[160px]"
            />
            <ArrowRight className="h-5 w-5 text-muted-foreground self-center shrink-0" />
            <Select value={newCategory || CATEGORIES[0]} onValueChange={setNewCategory}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={addMerchantRule} className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm">
              <Plus className="h-4 w-4" />
              Add rule
            </Button>
          </div>
          <ul className="space-y-2">
            {merchantRules.map((rule) => (
              <li
                key={rule.id}
                className="flex items-center justify-between gap-2 py-2 px-3 rounded-md bg-muted/40 text-sm"
              >
                <span className="font-medium">{rule.merchant}</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{rule.category}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeMerchantRule(rule.id)}
                  aria-label="Remove rule"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Recurring detection */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Repeat className="h-4 w-4 text-muted-foreground" />
            Recurring detection
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Subscriptions, rent, and payroll detected from your transactions.
          </p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {MOCK_RECURRING.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 py-3 px-3 rounded-md bg-muted/40 text-sm border border-transparent hover:border-border"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-medium capitalize',
                      item.type === 'subscription' && 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
                      item.type === 'rent' && 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
                      item.type === 'payroll' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    )}
                  >
                    {item.type}
                  </span>
                  <span className="font-medium">{item.name}</span>
                  {item.amount && (
                    <span className="text-muted-foreground tabular-nums">{item.amount}</span>
                  )}
                  <span className="text-muted-foreground text-xs">{item.frequency}</span>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Allocation rules */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Percent className="h-4 w-4 text-muted-foreground" />
            Allocation rules
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Split transactions by percentage (e.g. Internet 40% business, 60% personal).
          </p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {MOCK_ALLOCATIONS.map((rule) => (
              <li
                key={rule.id}
                className="flex items-center justify-between gap-2 py-3 px-3 rounded-md bg-muted/40 text-sm"
              >
                <span className="font-medium">{rule.description}</span>
                <span className="text-muted-foreground tabular-nums">
                  {rule.businessPercent}% business · {rule.personalPercent}% personal
                </span>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-2 h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm">
            <Plus className="h-4 w-4" />
            Add allocation rule
          </Button>
        </CardContent>
      </Card>

      {/* Suggested rules from AI */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            Suggested rules from AI
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Save a rule when the system notices repeated corrections.
          </p>
        </CardHeader>
        <CardContent>
          {suggestedRules.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No suggestions right now.</p>
          ) : (
            <ul className="space-y-3">
              {suggestedRules.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-3 rounded-md bg-muted/40 text-sm border border-border"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      “I noticed {s.exampleCount} similar correction{s.exampleCount !== 1 ? 's' : ''}—save as rule?”
                    </p>
                    <p className="text-muted-foreground text-xs mt-0.5">{s.proposedRule}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm" onClick={() => acceptSuggestion(s)}>
                      <Check className="h-4 w-4" />
                      Save as rule
                    </Button>
                    <Button variant="ghost" className="h-10 rounded-xl px-4" onClick={() => dismissSuggestion(s.id)}>
                      <X className="h-4 w-4" />
                      Dismiss
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Import / Export (optional) */}
      <Card className="border-border border-dashed">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Import / Export rules</CardTitle>
          <p className="text-sm text-muted-foreground">
            Optional: backup or move your rules to another account.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export rules
          </Button>
          <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm">
            <Upload className="h-4 w-4" />
            Import rules
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
