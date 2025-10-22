import React, { useState, useEffect, useReducer, createContext, useContext, useMemo, useRef, FC, ReactNode } from 'react';

// --- THEME & CUSTOMIZATION ---
type AccentColor = 'blue' | 'cyan' | 'green' | 'pink' | 'indigo';
type FontFamily = 'Inter' | 'Roboto' | 'Lato' | 'Montserrat';

interface Theme {
  fontFamily: FontFamily;
  accentColor: AccentColor;
}
const ThemeContext = createContext<Theme>({ fontFamily: 'Inter', accentColor: 'blue' });
const useTheme = () => useContext(ThemeContext);

const ACCENT_COLORS: { name: AccentColor, className: string }[] = [
    { name: 'blue', className: 'bg-blue-600' },
    { name: 'cyan', className: 'bg-cyan-500' },
    { name: 'green', className: 'bg-green-500' },
    { name: 'pink', className: 'bg-pink-500' },
    { name: 'indigo', className: 'bg-indigo-500' },
];

const FONT_FAMILIES: FontFamily[] = ['Inter', 'Roboto', 'Lato', 'Montserrat'];

// --- SVG ICONS ---
const Icon: FC<{ path: string; className?: string }> = ({ path, className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d={path} clipRule="evenodd" />
    </svg>
);
const ViewIcon = () => <Icon path="M10 12a2 2 0 100-4 2 2 0 000 4z" />;
const PrintIcon = () => <Icon path="M10.75 2.75a.75.75 0 00-1.5 0v2.5h-3a.75.75 0 000 1.5h3v2.5a.75.75 0 001.5 0v-2.5h3a.75.75 0 000-1.5h-3v-2.5zM4 10.75a.75.75 0 000 1.5h12a.75.75 0 000-1.5H4zM4.75 14a.75.75 0 01.75.75v2.5h9v-2.5a.75.75 0 011.5 0v2.5a.75.75 0 01-.75.75h-10.5a.75.75 0 01-.75-.75v-2.5a.75.75 0 01.75-.75z" />;
const EditIcon = () => <Icon path="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />;
const DeleteIcon = () => <Icon path="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" />;
const ExportIcon = () => <Icon path="M10 2a.75.75 0 01.75.75v5.59l1.97-1.97a.75.75 0 111.06 1.06l-3.5 3.5a.75.75 0 01-1.06 0l-3.5-3.5a.75.75 0 111.06-1.06l1.97 1.97V2.75A.75.75 0 0110 2zM4.25 9.5c.41 0 .75.34.75.75v3.5c0 .41.34.75.75.75h8.5a.75.75 0 00.75-.75v-3.5a.75.75 0 011.5 0v3.5A2.25 2.25 0 0114.75 16h-8.5A2.25 2.25 0 014 13.75v-3.5c0-.41.34-.75.75-.75z" />;


// --- TYPES ---
interface Rate {
  currency: string;
  rate: number;
  date: string;
}

interface Settings {
  base_currency: string;
  company_name?: string;
  company_address?: string;
  company_tax_id?: string;
  invoice_terms?: string;
  fontFamily?: FontFamily;
  accentColor?: AccentColor;
}

interface Person {
  id: string;
  name: string;
  role: 'CEO' | 'Worker';
}

interface Client {
    id: string;
    name: string;
    company?: string;
    email?: string;
    address?: string;
}

interface Project {
  id: string;
  name: string;
  total_budget: number;
  base_currency: string;
  date: string;
}

interface Contributor {
  id: string;
  project_id: string;
  user_id: string;
  role: string;
  share_type: 'percentage' | 'fixed';
  share_value: number;
  currency: string;
}

interface Payment {
  id: string;
  project_id: string;
  amount: number;
  currency: string;
  to_user_id: string;
  channel: string;
  fee: number;
  received_at: string;
  rate_override?: number;
}

interface Expense {
  id: string;
  amount: number;
  currency: string;
  paid_by_user_id: string;
  reason: string;
  date: string;
  project_id?: string;
  beneficiary_user_id?: string;
}

type TaskStatus = 'To Do' | 'In Progress' | 'Done';
type TaskPriority = 'Low' | 'Medium' | 'High';

interface Task {
  id: string;
  description: string;
  due_date: string;
  assigned_to_id: string;
  status: TaskStatus;
  priority: TaskPriority;
  project_id?: string;
}

type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Unpaid';
type InvoiceCategory = 'Client Services' | 'Expense Reimbursement' | 'Partner Payout' | 'Other';
type RecordType = 'Client Invoice' | 'Payment Voucher' | 'Expense Voucher';


interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

interface Invoice {
    id: string;
    invoiceNumber: string; // INV-001, PAY-001, EXP-001
    type: RecordType;
    status: InvoiceStatus;
    issueDate: string;
    currency: string;
    notes?: string;
    projectId?: string;
    category: InvoiceCategory;

    // --- Client Invoice Fields ---
    clientId?: string;
    items?: InvoiceItem[];
    taxRate?: number;
    billFromName?: string;
    billFromAddress?: string;
    dueDate?: string;
    terms?: string;
    recurring?: boolean;

    // --- Payment & Expense Voucher Fields ---
    personId?: string;     // For Payment Voucher
    payee?: string;        // For Expense Voucher
    amount?: number;
    reason?: string;
}


interface AppState {
  settings: Settings;
  people: Person[];
  clients: Client[];
  projects: Project[];
  contributors: Contributor[];
  payments: Payment[];
  expenses: Expense[];
  rates: Rate[];
  tasks: Task[];
  invoices: Invoice[];
}

type Entity = Person | Client | Project | Contributor | Payment | Expense | Task | Invoice;
type EntityKey = 'people' | 'clients' | 'projects' | 'contributors' | 'payments' | 'expenses' | 'tasks' | 'invoices';


// --- CONSTANTS & INITIAL DATA ---
const LOCAL_STORAGE_KEY = 'agency-tracker-v2';
const INITIAL_DATA: AppState = {
  settings: {
    base_currency: 'BDT',
    company_name: 'Your Company',
    company_address: '123 Main St, Anytown, USA',
    company_tax_id: 'BIN 123456789',
    invoice_terms: 'Thank you for your business!',
    fontFamily: 'Inter',
    accentColor: 'blue',
  },
  people: [
    { id: 'u_ceo1', name: 'John Doe', role: 'CEO' },
    { id: 'u_ceo2', name: 'Jane Smith', role: 'CEO' },
  ],
  clients: [
      { id: 'cli_1', name: 'Acme Corp', company: 'Acme Corporation', email: 'contact@acme.com', address: '456 Business Rd, Metropolis' },
  ],
  projects: [],
  contributors: [],
  payments: [],
  expenses: [],
  tasks: [],
  invoices: [],
  rates: [
    { currency: 'BDT', rate: 1, date: new Date().toISOString().split('T')[0] },
    { currency: 'USD', rate: 110, date: new Date().toISOString().split('T')[0] },
  ],
};
const TABS = ['Dashboard', 'People', 'Clients', 'Projects', 'Tasks', 'Payments', 'Expenses', 'Invoices', 'Reports', 'Profile'];

// --- UTILS ---
const generateId = (prefix: string): string => `${prefix}_${Math.random().toString(36).substr(2, 9)}`;
const money = (amount: number, currency: string): string => `${currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const findById = <T extends { id: string }>(arr: T[], id: string): T | undefined => arr.find(item => item.id === id);

const getRate = (rates: Rate[], currency: string, date: string): number => {
    const relevantRates = rates
        .filter(r => r.currency === currency && new Date(r.date) <= new Date(date))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return relevantRates.length > 0 ? relevantRates[0].rate : 1;
};

const toBase = (amount: number, currency: string, date: string, rates: Rate[], baseCurrency: string, overrideRate?: number): number => {
    if (currency === baseCurrency) return amount;
    const rate = overrideRate || getRate(rates, currency, date);
    const baseRate = getRate(rates, baseCurrency, date);
    return (amount * rate) / baseRate;
};

const getNextRecordNumber = (records: Invoice[], type: RecordType): string => {
    const prefixes: Record<RecordType, string> = {
        'Client Invoice': 'INV',
        'Payment Voucher': 'PAY',
        'Expense Voucher': 'EXP'
    };
    const prefix = prefixes[type];
    const relevantRecords = records.filter(r => r.type === type);
    if (relevantRecords.length === 0) return `${prefix}-001`;

    const latestRecord = relevantRecords.reduce((latest, current) => {
        const latestNum = parseInt(latest.invoiceNumber.split('-')[1] || '0');
        const currentNum = parseInt(current.invoiceNumber.split('-')[1] || '0');
        return currentNum > latestNum ? current : latest;
    });
    const nextNum = parseInt(latestRecord.invoiceNumber.split('-')[1] || '0') + 1;
    return `${prefix}-${String(nextNum).padStart(3, '0')}`;
};

const calculateRecordTotal = (record: Partial<Invoice>): number => {
    if (record.type === 'Client Invoice') {
        const subtotal = (record.items || []).reduce((sum, item) => sum + item.quantity * item.rate, 0);
        const taxAmount = subtotal * ((record.taxRate || 0) / 100);
        return subtotal + taxAmount;
    }
    return record.amount || 0;
};

const handleExportRecord = (record: any, name: string) => {
    const dataStr = JSON.stringify(record, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `${name.replace(/\s+/g, '_')}_${record.id}.json`);
    linkElement.click();
};

// --- STATE MANAGEMENT (Context & Reducer) ---
type Action =
  | { type: 'SET_STATE'; payload: AppState }
  | { type: 'SAVE_ENTITY'; payload: { entity: EntityKey; data: Entity } }
  | { type: 'DELETE_ENTITY'; payload: { entity: EntityKey; id: string } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'ADD_RATE'; payload: Rate }
  | { type: 'RESET_DATA' }
  | { type: 'MERGE_INVOICES', payload: Invoice[] };

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;
    case 'SAVE_ENTITY': {
      const { entity, data } = action.payload;
      const items = state[entity] as Entity[];
      const existingIndex = items.findIndex(item => item.id === data.id);
      const newItems = [...items];
      if (existingIndex > -1) {
        newItems[existingIndex] = data;
      } else {
        newItems.push(data);
      }
      return { ...state, [entity]: newItems };
    }
    case 'DELETE_ENTITY': {
        const { entity, id } = action.payload;
        if (entity === 'clients' && state.invoices.some(inv => inv.clientId === id)) {
            alert('Cannot delete this client. They have existing invoices. Please delete their invoices first.');
            return state;
        }

        let newState: AppState = { ...state, [entity]: (state[entity] as Entity[]).filter(item => item.id !== id) };

        if (entity === 'people') {
            newState = { ...newState,
                contributors: newState.contributors.filter(c => c.user_id !== id),
                payments: newState.payments.filter(p => p.to_user_id !== id),
                expenses: newState.expenses.filter(e => e.paid_by_user_id !== id || e.beneficiary_user_id !== id),
                tasks: newState.tasks.map(t => t.assigned_to_id === id ? { ...t, assigned_to_id: '' } : t)
            };
        }
        if (entity === 'projects') {
            newState = { ...newState,
                contributors: newState.contributors.filter(c => c.project_id !== id),
                payments: newState.payments.filter(p => p.project_id !== id),
                expenses: newState.expenses.filter(e => e.project_id !== id),
                tasks: newState.tasks.map(t => t.project_id === id ? { ...t, project_id: '' } : t),
                invoices: newState.invoices.map(i => i.projectId === id ? { ...i, projectId: '' } : i)
            };
        }
        return newState;
    }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'ADD_RATE':
      return { ...state, rates: [...state.rates, action.payload] };
    case 'RESET_DATA':
        return INITIAL_DATA;
    case 'MERGE_INVOICES': {
        const existingIds = new Set(state.invoices.map(inv => inv.id));
        const newInvoices = action.payload.filter(inv => !existingIds.has(inv.id));
        const skippedCount = action.payload.length - newInvoices.length;
        if (skippedCount > 0) {
            alert(`${skippedCount} record(s) were skipped because they already exist.`);
        }
        return { ...state, invoices: [...state.invoices, ...newInvoices] };
    }
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};

// --- REUSABLE UI COMPONENTS ---
const Card: FC<{ children: ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl shadow-lg p-6 ${className}`}>{children}</div>
);

type ButtonProps = {
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    children: ReactNode;
    variant?: 'brand' | 'ghost' | 'bad';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    className?: string;
}
const Button: FC<ButtonProps> = ({ onClick, children, variant = 'brand', type = 'button', disabled = false, className = '' }) => {
    const theme = useTheme();
    const baseClasses = 'px-4 py-2 rounded-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const colorClasses: Record<AccentColor, { brand: string, ring: string }> = {
        blue: { brand: 'bg-blue-600 hover:bg-blue-500', ring: 'focus:ring-blue-500' },
        cyan: { brand: 'bg-cyan-500 hover:bg-cyan-400', ring: 'focus:ring-cyan-500' },
        green: { brand: 'bg-green-500 hover:bg-green-400', ring: 'focus:ring-green-500' },
        pink: { brand: 'bg-pink-500 hover:bg-pink-400', ring: 'focus:ring-pink-500' },
        indigo: { brand: 'bg-indigo-500 hover:bg-indigo-400', ring: 'focus:ring-indigo-500' },
    };

    const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
        brand: `${colorClasses[theme.accentColor].brand} text-white ${colorClasses[theme.accentColor].ring}`,
        ghost: `bg-transparent border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white focus:ring-slate-500`,
        bad: `bg-red-600 text-white hover:bg-red-500 focus:ring-red-500`,
    };
    return <button type={type} onClick={onClick} disabled={disabled} className={`${baseClasses} ${variantClasses[variant]} ${className}`}>{children}</button>;
};

const IconButton: FC<{ onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void; children: ReactNode; title: string, className?: string }> = ({ onClick, children, title, className='' }) => (
    <button onClick={onClick} title={title} className={`p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors duration-150 ${className}`}>
        {children}
    </button>
);


const Modal: FC<{ isOpen: boolean; onClose: () => void; title: string; children: ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl shadow-lg w-full max-w-lg relative">
                <div className="p-6 border-b border-slate-700">
                    <h3 className="text-xl font-bold">{title}</h3>
                    <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl font-bold">&times;</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};


type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; };
const Input: FC<InputProps> = ({ label, hint, ...props }) => (
    <div>
        {label && <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>}
        <input {...props} className={`block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 focus:border-blue-500 ${props.className || ''}`} />
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
);

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; children: ReactNode; };
const Select: FC<SelectProps> = ({ label, hint, children, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
        <select {...props} className={`block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 focus:border-blue-500 ${props.className || ''}`}>
            {children}
        </select>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
);

type PillProps = { children: ReactNode; variant: 'ok' | 'warn' | 'bad' | 'default' | 'info'; };
const Pill: FC<PillProps> = ({ children, variant }) => {
    const variantClasses: Record<PillProps['variant'], string> = {
        ok: 'bg-green-900/50 border-green-500 text-green-300',
        warn: 'bg-yellow-900/50 border-yellow-500 text-yellow-300',
        bad: 'bg-red-900/50 border-red-500 text-red-300',
        info: 'bg-blue-900/50 border-blue-500 text-blue-300',
        default: 'bg-slate-700 border-slate-600 text-slate-300',
    };
    return <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${variantClasses[variant]}`}>{children}</span>;
}

// --- GLOBAL SEARCH COMPONENT ---
type SearchableEntityKey = 'people' | 'clients' | 'projects' | 'tasks' | 'payments' | 'expenses';
type SearchResult = { [key in SearchableEntityKey]?: Entity[] };

const GlobalSearch: FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
    const { state } = useAppContext();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult>({});
    const [isFocused, setIsFocused] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (query.length < 2) {
            setResults({});
            return;
        }

        const handler = setTimeout(() => {
            const searchTerm = query.toLowerCase();
            const found: SearchResult = {
                people: state.people.filter(p => p.name.toLowerCase().includes(searchTerm)),
                clients: state.clients.filter(c => c.name.toLowerCase().includes(searchTerm) || c.company?.toLowerCase().includes(searchTerm)),
                projects: state.projects.filter(p => p.name.toLowerCase().includes(searchTerm)),
                tasks: state.tasks.filter(t => t.description.toLowerCase().includes(searchTerm)),
                payments: state.payments.filter(p => p.channel.toLowerCase().includes(searchTerm) || String(p.amount).includes(searchTerm)),
                expenses: state.expenses.filter(e => e.reason.toLowerCase().includes(searchTerm)),
            };

            const finalResults = Object.entries(found).reduce((acc, [key, value]) => {
                if (Array.isArray(value) && value.length > 0) {
                    acc[key as SearchableEntityKey] = value;
                }
                return acc;
            }, {} as SearchResult);

            setResults(finalResults);
        }, 300);

        return () => clearTimeout(handler);
    }, [query, state]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleResultClick = (tab: string) => {
        setActiveTab(tab);
        setQuery('');
        setResults({});
        setIsFocused(false);
    };

    const renderResultItem = (entityKey: SearchableEntityKey, item: Entity) => {
        switch (entityKey) {
            case 'people':
                const person = item as Person;
                return <div className="text-sm"><strong>{person.name}</strong> <span className="text-slate-400">- {person.role}</span></div>;
            case 'clients':
                const client = item as Client;
                return <div className="text-sm"><strong>{client.name}</strong> <span className="text-slate-400">- {client.company || 'Client'}</span></div>;
            case 'projects':
                const project = item as Project;
                return <div className="text-sm"><strong>{project.name}</strong> <span className="text-slate-400">- {money(project.total_budget, project.base_currency)}</span></div>;
            case 'tasks':
                const task = item as Task;
                return <div className="text-sm truncate"><strong>Task:</strong> {task.description}</div>;
            case 'payments':
                const payment = item as Payment;
                const projectForPayment = findById(state.projects, payment.project_id);
                return <div className="text-sm"><strong>Payment:</strong> {money(payment.amount, payment.currency)} via {payment.channel} for {projectForPayment?.name || 'N/A'}</div>;
            case 'expenses':
                const expense = item as Expense;
                return <div className="text-sm"><strong>Expense:</strong> {money(expense.amount, expense.currency)} for {expense.reason}</div>;
            default:
                return null;
        }
    };
    
    const hasResults = Object.values(results).some(r => Array.isArray(r) && r.length > 0);

    return (
        <div className="relative w-full" ref={searchContainerRef}>
            <div className="relative">
                 <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg className="h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
                    </svg>
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    placeholder="Search everywhere..."
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg shadow-sm py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
            </div>
            {isFocused && (query.length > 1) && (
                <div className="absolute z-10 mt-2 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-2xl max-h-96 overflow-y-auto">
                   {hasResults ? (
                       Object.entries(results).map(([key, items]) => {
                           if (!Array.isArray(items) || items.length === 0) return null;
                           const tabName = key.charAt(0).toUpperCase() + key.slice(1);
                           return (
                               <div key={key}>
                                   <h4 className="text-xs uppercase text-slate-400 font-semibold px-4 pt-3 pb-1">{tabName}</h4>
                                   <ul>
                                       {items.map(item => (
                                           <li key={item.id}>
                                               <button onClick={() => handleResultClick(tabName)} className="w-full text-left px-4 py-2 hover:bg-slate-700/50 transition-colors duration-150">
                                                   {renderResultItem(key as SearchableEntityKey, item)}
                                               </button>
                                           </li>
                                       ))}
                                   </ul>
                               </div>
                           );
                       })
                   ) : (
                       <div className="p-4 text-sm text-slate-500">No results found for "{query}".</div>
                   )}
                </div>
            )}
        </div>
    );
};

// --- API SYNC MODAL ---
const APISyncModal: FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { state } = useAppContext();
    const [apiUrl, setApiUrl] = useState('');
    const [syncStatus, setSyncStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSync = async () => {
        if (!apiUrl) {
            alert('Please enter an API URL.');
            return;
        }
        setSyncStatus('sending');
        setErrorMessage(null);
        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(state),
            });
            if (!response.ok) {
                throw new Error(`API responded with status: ${response.status}`);
            }
            setSyncStatus('success');
            setTimeout(() => {
                onClose();
                setSyncStatus('idle');
            }, 2000);
        } catch (error) {
            setSyncStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'An unknown error occurred.');
        }
    };
    
    useEffect(() => {
        // Reset state when modal is closed
        if (!isOpen) {
            setApiUrl('');
            setSyncStatus('idle');
            setErrorMessage(null);
        }
    }, [isOpen]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Sync Data via API">
            <div className="space-y-4">
                <p className="text-sm text-slate-400">
                    Enter the API endpoint URL where you want to send the application data. The data will be sent as a JSON payload in a POST request.
                </p>
                <Input 
                    label="API Endpoint URL" 
                    type="url"
                    placeholder="https://yourapi.com/endpoint"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    disabled={syncStatus === 'sending'}
                />
                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="ghost" onClick={onClose} disabled={syncStatus === 'sending'}>Cancel</Button>
                    <Button onClick={handleSync} disabled={syncStatus === 'sending' || !apiUrl}>
                        {syncStatus === 'sending' ? 'Sending...' : 'Send Data'}
                    </Button>
                </div>
                {syncStatus === 'success' && (
                    <p className="text-green-400 text-sm">Data sent successfully! Closing modal...</p>
                )}
                {syncStatus === 'error' && (
                    <p className="text-red-400 text-sm">Error: {errorMessage}</p>
                )}
            </div>
        </Modal>
    );
};


// --- HEADER COMPONENT ---
const Header: FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
    const { state, dispatch } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isApiModalOpen, setIsApiModalOpen] = useState(false);

    const handleExport = () => {
        const dataStr = JSON.stringify(state, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', 'agency-tracker.json');
        linkElement.click();
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target?.result as string);
                    // Add validation here if needed
                    dispatch({ type: 'SET_STATE', payload: importedData });
                    alert('Data imported successfully!');
                } catch (error) {
                    alert('Error importing data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        }
    };
    
    const handleReset = () => {
        if (window.confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            dispatch({ type: 'RESET_DATA' });
            alert('Data has been reset.');
        }
    };

    return (
        <>
            <APISyncModal isOpen={isApiModalOpen} onClose={() => setIsApiModalOpen(false)} />
            <header className="mb-8">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Agency Master Tracker</h1>
                        <p className="text-sm text-slate-400">Your All-in-One Business Dashboard</p>
                    </div>
                    
                    <div className="w-full md:w-auto md:flex-grow md:max-w-md lg:max-w-lg order-last md:order-none">
                         <GlobalSearch setActiveTab={setActiveTab} />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button onClick={() => setIsApiModalOpen(true)} variant="ghost">Sync via API</Button>
                        <Button onClick={handleExport} variant="ghost">Export JSON</Button>
                        <Button onClick={() => fileInputRef.current?.click()} variant="ghost">Import</Button>
                        <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
                        <Button onClick={handleReset} variant="bad">Reset</Button>
                    </div>
                </div>
            </header>
        </>
    );
};

// --- TABS COMPONENT ---
interface TabsProps { activeTab: string; setActiveTab: (tab: string) => void; }
const Tabs: FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    const theme = useTheme();
    const activeClasses: Record<AccentColor, string> = {
        blue: 'bg-blue-600',
        cyan: 'bg-cyan-500',
        green: 'bg-green-500',
        pink: 'bg-pink-500',
        indigo: 'bg-indigo-500',
    };
    return (
        <nav className="flex flex-wrap gap-2 mb-6">
            {TABS.map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${
                        activeTab === tab 
                            ? `${activeClasses[theme.accentColor]} text-white` 
                            : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </nav>
    );
};

// --- SECTION: Dashboard ---
interface Activity { type: 'Payment' | 'Expense' | 'Project' | 'Invoice'; date: string; details: string; baseValue: number; }
const Dashboard: FC = () => {
    const { state, dispatch } = useAppContext();
    const { settings, rates, payments, expenses, projects, invoices, clients } = state;
    const [newRate, setNewRate] = useState({ currency: 'USD', rate: '', date: new Date().toISOString().split('T')[0] });
    
    const stats = useMemo(() => {
        const totalIncome = payments.reduce((sum, p) => sum + toBase(p.amount - p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override), 0);
        const totalExpense = expenses.reduce((sum, e) => sum + toBase(e.amount, e.currency, e.date, rates, settings.base_currency), 0);
        const netProfit = totalIncome - totalExpense;
        return { totalIncome, totalExpense, netProfit, activeProjects: projects.length };
    }, [payments, expenses, projects, rates, settings.base_currency]);

    const handleBaseCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newBase = e.target.value;
        dispatch({ type: 'UPDATE_SETTINGS', payload: { base_currency: newBase } });
        if (!rates.find(r => r.currency === newBase)) {
            dispatch({ type: 'ADD_RATE', payload: { currency: newBase, rate: 1, date: new Date().toISOString().split('T')[0] } });
        }
    };
    
    const handleAddRate = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (newRate.currency && newRate.rate && newRate.date) {
            dispatch({ type: 'ADD_RATE', payload: { ...newRate, rate: parseFloat(newRate.rate) } });
            setNewRate({ currency: 'USD', rate: '', date: new Date().toISOString().split('T')[0] });
        }
    };

    const recentActivities = useMemo((): Activity[] => {
        const allActivities: Activity[] = [
            ...payments.map(p => ({ type: 'Payment' as const, date: p.received_at, details: `${money(p.amount, p.currency)} from ${findById(projects,p.project_id)?.name || 'N/A'}`, baseValue: toBase(p.amount-p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override) })),
            ...expenses.map(e => ({ type: 'Expense' as const, date: e.date, details: `${money(e.amount, e.currency)} for ${e.reason}`, baseValue: toBase(e.amount, e.currency, e.date, rates, settings.base_currency) })),
            ...projects.map(p => ({ type: 'Project' as const, date: p.date, details: `Started: ${p.name}`, baseValue: toBase(p.total_budget, p.base_currency, p.date, rates, settings.base_currency) })),
            ...invoices.map(i => ({ type: 'Invoice' as const, date: i.issueDate, details: `${i.invoiceNumber} to ${findById(clients, i.clientId || '')?.name || 'N/A'}`, baseValue: toBase(calculateRecordTotal(i), i.currency, i.issueDate, rates, settings.base_currency) }))
        ];
        return allActivities.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
    }, [payments, expenses, projects, invoices, rates, settings.base_currency, clients]);
    
    const channelIncome = useMemo(() => {
        const incomeByChannel: Record<string, number> = {};
        payments.forEach(p => {
            const baseValue = toBase(p.amount - p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override);
            incomeByChannel[p.channel] = (incomeByChannel[p.channel] || 0) + baseValue;
        });
        const maxIncome = Math.max(...Object.values(incomeByChannel), 0);
        return { channels: Object.entries(incomeByChannel), maxIncome };
    }, [payments, rates, settings.base_currency]);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card><div className="text-slate-400">Total Income</div><div className="text-2xl font-bold">{money(stats.totalIncome, settings.base_currency)}</div></Card>
                    <Card><div className="text-slate-400">Total Expense</div><div className="text-2xl font-bold">{money(stats.totalExpense, settings.base_currency)}</div></Card>
                    <Card><div className="text-slate-400">Net Profit</div><div className={`text-2xl font-bold ${stats.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>{money(stats.netProfit, settings.base_currency)}</div></Card>
                    <Card><div className="text-slate-400">Active Projects</div><div className="text-2xl font-bold">{stats.activeProjects}</div></Card>
                </div>
                <Card>
                    <h3 className="font-bold text-lg mb-4">Recent Activities</h3>
                    <div className="space-y-3">
                        {recentActivities.length > 0 ? recentActivities.map((act, i) => (
                            <div key={i} className="flex justify-between items-center text-sm p-2 bg-slate-900/50 rounded-md">
                                <div className="flex items-center gap-3">
                                    <Pill variant={act.type === 'Payment' ? 'ok' : act.type === 'Expense' ? 'bad' : act.type === 'Invoice' ? 'info' : 'default'}>{act.type}</Pill>
                                    <div>
                                        <div>{act.details}</div>
                                        <div className="text-xs text-slate-400">{new Date(act.date).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <div className="font-semibold">{money(act.baseValue, settings.base_currency)}</div>
                            </div>
                        )) : <p className="text-slate-500">No recent activities.</p>}
                    </div>
                </Card>
                <Card>
                    <h3 className="font-bold text-lg mb-4">Channel-wise Income</h3>
                    <div className="space-y-2">
                        {channelIncome.channels.length > 0 ? channelIncome.channels.map(([channel, income]) => (
                             <div key={channel}>
                                 <div className="flex justify-between text-sm mb-1">
                                     <span>{channel}</span>
                                     <span className="font-semibold">{money(income, settings.base_currency)}</span>
                                 </div>
                                 <div className="w-full bg-slate-700 rounded-full h-2.5">
                                     <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2.5 rounded-full" style={{width: `${channelIncome.maxIncome > 0 ? (income / channelIncome.maxIncome) * 100 : 0}%`}}></div>
                                 </div>
                             </div>
                        )) : <p className="text-slate-500">No income data available.</p>}
                    </div>
                </Card>
            </div>
            <div className="space-y-6">
                <Card>
                    <h3 className="font-bold text-lg mb-4">Currency Management</h3>
                    <form onSubmit={handleAddRate} className="space-y-4">
                        <Select label="Base Currency" hint="বেস কারেন্সি সেট করুন" value={settings.base_currency} onChange={handleBaseCurrencyChange}>
                           {Array.from(new Set(rates.map(r => r.currency))).map(c => <option key={c} value={c}>{c}</option>)}
                        </Select>
                        <Input label="New Currency" hint="নতুন কারেন্সি যোগ করুন (e.g., USD)" value={newRate.currency} onChange={e => setNewRate({...newRate, currency: e.target.value.toUpperCase()})} />
                        <Input label="Rate" type="number" step="0.01" hint={`1 ${newRate.currency} = ? ${settings.base_currency}`} value={newRate.rate} onChange={e => setNewRate({...newRate, rate: e.target.value})} required/>
                        <Input label="Date" type="date" value={newRate.date} onChange={e => setNewRate({...newRate, date: e.target.value})} required/>
                        <Button type="submit">Add Rate</Button>
                    </form>
                </Card>
                <Card>
                     <h3 className="font-bold text-lg mb-4">Recent Rates</h3>
                     <div className="space-y-2">
                         {rates.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10).map((rate, i) => (
                             <div key={i} className="flex justify-between text-sm p-2 bg-slate-900/50 rounded-md">
                                 <span>1 {rate.currency} = {rate.rate} {settings.base_currency}</span>
                                 <span className="text-slate-400">{new Date(rate.date).toLocaleDateString()}</span>
                             </div>
                         ))}
                     </div>
                </Card>
            </div>
        </div>
    );
};

// --- SECTION: People ---
const PersonProfile: FC<{ personId: string; onBack: () => void }> = ({ personId, onBack }) => {
    const { state, dispatch } = useAppContext();
    const { people, projects, contributors, tasks, payments, expenses, rates, settings } = state;
    
    const [isPayModalOpen, setPayModalOpen] = useState(false);
    const [isAssignModalOpen, setAssignModalOpen] = useState(false);
    const [paymentDetails, setPaymentDetails] = useState<{ person: Person; project: Project; due: number } | null>(null);

    const person = useMemo(() => findById(people, personId), [people, personId]);

    const personData = useMemo(() => {
        if (!person) return null;
        const personContributors = contributors.filter(c => c.user_id === person.id);
        const personProjects = personContributors.map(c => findById(projects, c.project_id)).filter((p): p is Project => !!p);
        const personTasks = tasks.filter(t => t.assigned_to_id === person.id);

        const projectDetails = personProjects.map(project => {
            const contributorInfo = personContributors.find(c => c.project_id === project.id)!;
            
            const projectPayments = payments.filter(p => p.project_id === project.id);
            const netIncome = projectPayments.reduce((sum, p) => sum + toBase(p.amount - p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override), 0);

            let allocated = 0;
            if (person.role === 'Worker') {
                 if (contributorInfo.share_type === 'percentage') {
                    allocated = (netIncome * contributorInfo.share_value) / 100;
                } else {
                    allocated = toBase(contributorInfo.share_value, contributorInfo.currency, new Date().toISOString(), rates, settings.base_currency);
                }
            }
            
            const paid = expenses.filter(e => e.beneficiary_user_id === person.id && e.project_id === project.id)
                                .reduce((sum, e) => sum + toBase(e.amount, e.currency, e.date, rates, settings.base_currency), 0);

            const due = allocated - paid;
            return { project, contributorInfo, due };
        });

        return { person, personTasks, projectDetails };
    }, [person, contributors, projects, tasks, payments, expenses, rates, settings]);

    if (!person || !personData) return <div>Person not found. <Button onClick={onBack}>Go Back</Button></div>;

    const handlePay = (project: Project, due: number) => {
        setPaymentDetails({ person, project, due });
        setPayModalOpen(true);
    };

    const PayModal: FC = () => {
        const [form, setForm] = useState({
            paid_by_user_id: state.people.find(p => p.role === 'CEO')?.id || '',
            amount: paymentDetails?.due.toFixed(2) || '',
            currency: settings.base_currency,
            date: new Date().toISOString().split('T')[0]
        });
        
        if (!paymentDetails) return null;

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            dispatch({
                type: 'SAVE_ENTITY',
                payload: {
                    entity: 'expenses',
                    data: {
                        id: generateId('exp'),
                        amount: parseFloat(form.amount),
                        currency: form.currency,
                        paid_by_user_id: form.paid_by_user_id,
                        reason: `Payment to ${paymentDetails.person.name} for ${paymentDetails.project.name}`,
                        date: form.date,
                        project_id: paymentDetails.project.id,
                        beneficiary_user_id: paymentDetails.person.id
                    }
                }
            });
            setPayModalOpen(false);
            setPaymentDetails(null);
        };

        return (
            <Modal isOpen={isPayModalOpen} onClose={() => setPayModalOpen(false)} title={`Pay ${person.name}`}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p>You are paying <strong className="text-white">{money(paymentDetails.due, settings.base_currency)}</strong> for their work on <strong className="text-white">{paymentDetails.project.name}</strong>.</p>
                    <Select label="Paid By (CEO)" value={form.paid_by_user_id} onChange={e => setForm({...form, paid_by_user_id: e.target.value})} required>{people.filter(p => p.role === 'CEO').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Input label="Amount" type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required/>
                    <Input label="Currency" value={form.currency} onChange={e => setForm({...form, currency: e.target.value.toUpperCase()})} required/>
                    <Input label="Date" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setPayModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Confirm Payment</Button>
                    </div>
                </form>
            </Modal>
        )
    };
    
    const AssignProjectModal: FC = () => {
        const [form, setForm] = useState({ project_id: '', role: '', share_type: 'percentage' as 'percentage' | 'fixed', share_value: '', currency: 'USD' });
        const unassignedProjects = projects.filter(p => !contributors.some(c => c.project_id === p.id && c.user_id === person.id));

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            dispatch({
                type: 'SAVE_ENTITY', payload: {
                    entity: 'contributors', data: {
                        id: generateId('c'), user_id: person.id, ...form, share_value: parseFloat(form.share_value)
                    }
                }
            });
            setAssignModalOpen(false);
        };

        return (
             <Modal isOpen={isAssignModalOpen} onClose={() => setAssignModalOpen(false)} title={`Assign ${person.name} to a project`}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Select label="Project" value={form.project_id} onChange={e => setForm({...form, project_id: e.target.value})} required>
                        <option value="">Select Project</option>{unassignedProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                    <Input label="Role in Project" value={form.role} onChange={e => setForm({...form, role: e.target.value})} required />
                    <Select label="Share Type" value={form.share_type} onChange={e => setForm({...form, share_type: e.target.value as 'percentage' | 'fixed'})}>
                        <option value="percentage">Percentage</option><option value="fixed">Fixed</option>
                    </Select>
                    <Input label="Share Value" type="number" value={form.share_value} onChange={e => setForm({...form, share_value: e.target.value})} required />
                    <Input label="Currency" value={form.currency} onChange={e => setForm({...form, currency: e.target.value.toUpperCase()})} required />
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={unassignedProjects.length === 0}>Assign Project</Button>
                    </div>
                     {unassignedProjects.length === 0 && <p className="text-sm text-yellow-400 mt-2">This person is already a contributor on all existing projects.</p>}
                </form>
            </Modal>
        )
    }

    return (
        <div className="space-y-6">
            <PayModal />
            <AssignProjectModal />
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-white">{person.name}</h2>
                    <Pill variant={person.role === 'CEO' ? 'warn' : 'default'}>{person.role}</Pill>
                </div>
                <Button variant="ghost" onClick={onBack}>&larr; Back to List</Button>
            </div>

            <Card>
                <div className="flex flex-wrap gap-8">
                     <div><span className="text-slate-400">Projects Involved</span><div className="text-xl font-bold">{personData.projectDetails.length}</div></div>
                     <div><span className="text-slate-400">Open Tasks</span><div className="text-xl font-bold">{personData.personTasks.filter(t => t.status !== 'Done').length}</div></div>
                </div>
            </Card>

            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">Projects</h3>
                    <Button onClick={() => setAssignModalOpen(true)}>Assign to Project</Button>
                </div>
                <div className="overflow-x-auto">
                     <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3">Project</th>
                                <th className="px-6 py-3">Role</th>
                                <th className="px-6 py-3">Share</th>
                                {person.role === 'Worker' && <th className="px-6 py-3 text-right">Amount Due</th>}
                                {person.role === 'Worker' && <th className="px-6 py-3"></th>}
                            </tr>
                        </thead>
                        <tbody>
                            {personData.projectDetails.map(({project, contributorInfo, due}) => (
                                <tr key={project.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-white">{project.name}</td>
                                    <td className="px-6 py-4">{contributorInfo.role}</td>
                                    <td className="px-6 py-4">{contributorInfo.share_type === 'percentage' ? `${contributorInfo.share_value}%` : money(contributorInfo.share_value, contributorInfo.currency)}</td>
                                    {person.role === 'Worker' && <td className="px-6 py-4 text-right font-semibold"><Pill variant={due > 0 ? 'warn' : 'ok'}>{money(due, settings.base_currency)}</Pill></td>}
                                    {person.role === 'Worker' && <td className="px-6 py-4 text-right">{due > 0.01 && <Button variant="brand" onClick={() => handlePay(project, due)}>Pay Due</Button>}</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
             <Card>
                <h3 className="font-bold text-lg mb-4">Tasks</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                         <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr><th className="px-6 py-3">Description</th><th className="px-6 py-3">Project</th><th className="px-6 py-3">Due Date</th><th className="px-6 py-3">Status</th></tr>
                        </thead>
                        <tbody>
                            {personData.personTasks.map(task => {
                                const project = findById(projects, task.project_id || '');
                                return (
                                    <tr key={task.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                        <td className="px-6 py-4">{task.description}</td>
                                        <td className="px-6 py-4">{project?.name || '—'}</td>
                                        <td className="px-6 py-4">{new Date(task.due_date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4"><Pill variant={task.status === 'Done' ? 'ok' : task.status === 'In Progress' ? 'warn' : 'default'}>{task.status}</Pill></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                     {personData.personTasks.length === 0 && <p className="text-center text-slate-500 py-4">No tasks assigned.</p>}
                </div>
            </Card>

        </div>
    );
}


const People: FC = () => {
    const { state, dispatch } = useAppContext();
    const [editingPerson, setEditingPerson] = useState<Person | null>(null);
    const [formState, setFormState] = useState<{name: string, role: 'CEO' | 'Worker'}>({ name: '', role: 'Worker' });
    const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

    useEffect(() => {
        if (editingPerson) {
            setFormState({ name: editingPerson.name, role: editingPerson.role });
        } else {
            setFormState({ name: '', role: 'Worker' });
        }
    }, [editingPerson]);

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!formState.name) {
            alert('Name is required');
            return;
        }
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'people',
                data: { id: editingPerson?.id || generateId('u'), ...formState },
            },
        });
        setEditingPerson(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this person? All related data (contributions, payments, expenses, tasks) will be affected.')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'people', id } });
            if (selectedPersonId === id) {
                setSelectedPersonId(null);
            }
        }
    };
    
    if (selectedPersonId) {
        return <PersonProfile personId={selectedPersonId} onBack={() => setSelectedPersonId(null)} />;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
                <h3 className="font-bold text-lg mb-4">{editingPerson ? 'Edit Person' : 'Add New Person'}</h3>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Name" hint="ব্যক্তির নাম" value={formState.name} onChange={e => setFormState({...formState, name: e.target.value})} required />
                    <Select label="Role" hint="ভূমিকা" value={formState.role} onChange={e => setFormState({...formState, role: e.target.value as 'CEO' | 'Worker'})}>
                        <option value="Worker">Worker</option>
                        <option value="CEO">CEO</option>
                    </Select>
                    <div className="flex gap-2">
                        <Button type="submit">{editingPerson ? 'Update Person' : 'Save Person'}</Button>
                        {editingPerson && <Button variant="ghost" type="button" onClick={() => setEditingPerson(null)}>Cancel</Button>}
                    </div>
                </form>
            </Card>
            <Card className="lg:col-span-2">
                <h3 className="font-bold text-lg mb-4">People List</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3">Name</th>
                                <th className="px-6 py-3">Role</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.people.map(person => (
                                <tr key={person.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium">
                                        <button onClick={() => setSelectedPersonId(person.id)} className="text-cyan-400 hover:text-cyan-300 hover:underline">
                                           {person.name}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4"><Pill variant={person.role === 'CEO' ? 'warn' : 'default'}>{person.role}</Pill></td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2 justify-end">
                                            <IconButton title="Export Person" onClick={(e) => { e.stopPropagation(); handleExportRecord(person, 'person'); }}><ExportIcon /></IconButton>
                                            <IconButton title="Edit Person" onClick={(e) => { e.stopPropagation(); setEditingPerson(person); }}><EditIcon /></IconButton>
                                            <IconButton title="Delete Person" onClick={(e) => { e.stopPropagation(); handleDelete(person.id)}} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- SECTION: Clients ---
const ClientProfile: FC<{ clientId: string; onBack: () => void; onViewInvoice: (id: string) => void; }> = ({ clientId, onBack, onViewInvoice }) => {
    const { state } = useAppContext();
    const { clients, invoices, settings } = state;
    const client = findById(clients, clientId);

    const clientData = useMemo(() => {
        if (!client) return null;
        const clientInvoices = invoices.filter(inv => inv.clientId === client.id);
        const totalBilled = clientInvoices.reduce((sum, inv) => sum + calculateRecordTotal(inv), 0);
        const totalPaid = clientInvoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + calculateRecordTotal(inv), 0);
        const outstanding = totalBilled - totalPaid;
        return { client, clientInvoices, totalBilled, outstanding };
    }, [client, invoices]);

    if (!clientData) return <div>Client not found. <Button onClick={onBack}>Go Back</Button></div>;
    
    const statusPillVariant: Record<InvoiceStatus, PillProps['variant']> = { Draft: 'default', Sent: 'info', Paid: 'ok', Overdue: 'bad', Unpaid: 'warn' };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-white">{clientData.client.name}</h2>
                    <p className="text-slate-400">{clientData.client.company}</p>
                    <p className="text-slate-400">{clientData.client.email}</p>
                </div>
                <Button variant="ghost" onClick={onBack}>&larr; Back to List</Button>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <Card>
                    <div className="text-slate-400">Total Billed</div>
                    <div className="text-2xl font-bold">{money(clientData.totalBilled, settings.base_currency)}</div>
                 </Card>
                 <Card>
                    <div className="text-slate-400">Outstanding Balance</div>
                    <div className={`text-2xl font-bold ${clientData.outstanding > 0 ? 'text-yellow-400' : 'text-green-400'}`}>{money(clientData.outstanding, settings.base_currency)}</div>
                 </Card>
             </div>
             <Card>
                <h3 className="font-bold text-lg mb-4">Invoice History</h3>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                         <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3">Number</th><th className="px-6 py-3">Issue Date</th>
                                <th className="px-6 py-3">Total</th><th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                        {clientData.clientInvoices.map(inv => (
                            <tr key={inv.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                <td className="px-6 py-4 font-medium">{inv.invoiceNumber}</td>
                                <td className="px-6 py-4">{new Date(inv.issueDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{money(calculateRecordTotal(inv), inv.currency)}</td>
                                <td className="px-6 py-4"><Pill variant={statusPillVariant[inv.status]}>{inv.status}</Pill></td>
                                <td className="px-6 py-4 text-right">
                                    <IconButton title="View Invoice" onClick={() => onViewInvoice(inv.id)}><ViewIcon /></IconButton>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                     {clientData.clientInvoices.length === 0 && <p className="text-center text-slate-500 py-4">No invoices for this client yet.</p>}
                 </div>
             </Card>
        </div>
    );
};

const Clients: FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
    const { state, dispatch } = useAppContext();
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formState, setFormState] = useState({ name: '', company: '', email: '', address: '' });
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

    useEffect(() => {
        if (editingClient) {
            setFormState({
                name: editingClient.name,
                company: editingClient.company || '',
                email: editingClient.email || '',
                address: editingClient.address || ''
            });
        }
        else setFormState({ name: '', company: '', email: '', address: '' });
    }, [editingClient]);

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch({
            type: 'SAVE_ENTITY',
            payload: { entity: 'clients', data: { id: editingClient?.id || generateId('cli'), ...formState } }
        });
        setEditingClient(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this client?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'clients', id } });
        }
    };
    
    if (selectedClientId) {
        return <ClientProfile
            clientId={selectedClientId}
            onBack={() => setSelectedClientId(null)}
            onViewInvoice={(invoiceId) => {
                localStorage.setItem('temp_invoice_id', invoiceId);
                setActiveTab('Invoices');
            }}
        />;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
                <h3 className="font-bold text-lg mb-4">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Client/Contact Name" value={formState.name} onChange={e => setFormState({...formState, name: e.target.value})} required />
                    <Input label="Company Name" value={formState.company} onChange={e => setFormState({...formState, company: e.target.value})} />
                    <Input label="Email" type="email" value={formState.email} onChange={e => setFormState({...formState, email: e.target.value})} />
                    <Input label="Address" value={formState.address} onChange={e => setFormState({...formState, address: e.target.value})} />
                    <div className="flex gap-2">
                        <Button type="submit">{editingClient ? 'Update Client' : 'Save Client'}</Button>
                        {editingClient && <Button variant="ghost" type="button" onClick={() => setEditingClient(null)}>Cancel</Button>}
                    </div>
                </form>
            </Card>
            <Card className="lg:col-span-2">
                <h3 className="font-bold text-lg mb-4">Client List</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3">Name</th>
                                <th className="px-6 py-3">Company</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.clients.map(client => (
                                <tr key={client.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium"><button onClick={() => setSelectedClientId(client.id)} className="text-cyan-400 hover:text-cyan-300 hover:underline">{client.name}</button></td>
                                    <td className="px-6 py-4">{client.company}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2 justify-end">
                                            <IconButton title="Export Client" onClick={() => handleExportRecord(client, 'client')}><ExportIcon /></IconButton>
                                            <IconButton title="Edit Client" onClick={() => setEditingClient(client)}><EditIcon /></IconButton>
                                            <IconButton title="Delete Client" onClick={() => handleDelete(client.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};


// --- SECTION: Projects ---
const Projects: FC = () => {
    const { state, dispatch } = useAppContext();

    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [projectForm, setProjectForm] = useState({ name: '', total_budget: '', base_currency: 'USD', date: new Date().toISOString().split('T')[0] });
    useEffect(() => {
        if (editingProject) {
            setProjectForm({ name: editingProject.name, total_budget: String(editingProject.total_budget), base_currency: editingProject.base_currency, date: editingProject.date });
        } else {
            setProjectForm({ name: '', total_budget: '', base_currency: 'USD', date: new Date().toISOString().split('T')[0] });
        }
    }, [editingProject]);
    
    const handleProjectSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'projects',
                data: { ...projectForm, id: editingProject?.id || generateId('p'), total_budget: parseFloat(projectForm.total_budget) }
            }
        });
        setEditingProject(null);
    };
    const handleProjectDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this project? All related contributors, payments, expenses and tasks will be affected.')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'projects', id } });
        }
    };
    
    const [editingContributor, setEditingContributor] = useState<Contributor | null>(null);
    const [contribForm, setContribForm] = useState({ project_id: '', user_id: '', role: '', share_type: 'percentage' as 'percentage' | 'fixed', share_value: '', currency: 'USD' });
    useEffect(() => {
        if (editingContributor) {
            setContribForm({ ...editingContributor, share_value: String(editingContributor.share_value) });
        } else {
            setContribForm({ project_id: state.projects[0]?.id || '', user_id: state.people[0]?.id || '', role: '', share_type: 'percentage', share_value: '', currency: 'USD' });
        }
    }, [editingContributor, state.projects, state.people]);
    
    const handleContribSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!contribForm.project_id || !contribForm.user_id) {
            alert('Please select a project and a person.');
            return;
        }
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'contributors',
                data: { ...contribForm, id: editingContributor?.id || generateId('c'), share_value: parseFloat(contribForm.share_value) }
            }
        });
        setEditingContributor(null);
    };

    const handleContribDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this contributor?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'contributors', id } });
        }
    };


    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                    <h3 className="font-bold text-lg mb-4">{editingProject ? 'Edit Project' : 'Add New Project'}</h3>
                    <form onSubmit={handleProjectSave} className="space-y-4">
                        <Input label="Project Name" hint="প্রকল্পের নাম" value={projectForm.name} onChange={e => setProjectForm({...projectForm, name: e.target.value})} required />
                        <Input label="Total Budget" type="number" hint="মোট বাজেট" value={projectForm.total_budget} onChange={e => setProjectForm({...projectForm, total_budget: e.target.value})} required />
                        <Input label="Currency" hint="মুদ্রা" value={projectForm.base_currency} onChange={e => setProjectForm({...projectForm, base_currency: e.target.value.toUpperCase()})} required />
                        <Input label="Date" type="date" hint="তারিখ" value={projectForm.date} onChange={e => setProjectForm({...projectForm, date: e.target.value})} required />
                        <div className="flex gap-2">
                           <Button type="submit">{editingProject ? 'Update Project' : 'Save Project'}</Button>
                           {editingProject && <Button variant="ghost" type="button" onClick={() => setEditingProject(null)}>Cancel</Button>}
                        </div>
                    </form>
                </Card>
                <Card className="lg:col-span-2">
                    <h3 className="font-bold text-lg mb-4">Projects List</h3>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr><th className="px-6 py-3">Name</th><th className="px-6 py-3">Budget</th><th className="px-6 py-3">Date</th><th className="px-6 py-3 text-right">Actions</th></tr>
                            </thead>
                            <tbody>
                                {state.projects.map(p => (
                                    <tr key={p.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                        <td className="px-6 py-4 font-medium text-white">{p.name}</td>
                                        <td className="px-6 py-4">{money(p.total_budget, p.base_currency)}</td>
                                        <td className="px-6 py-4">{new Date(p.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2 justify-end">
                                                <IconButton title="Export Project" onClick={() => handleExportRecord(p, 'project')}><ExportIcon /></IconButton>
                                                <IconButton title="Edit Project" onClick={() => setEditingProject(p)}><EditIcon /></IconButton>
                                                <IconButton title="Delete Project" onClick={() => handleProjectDelete(p.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <h3 className="font-bold text-lg mb-4">{editingContributor ? 'Edit Contributor' : 'Add New Contributor'}</h3>
                    <form onSubmit={handleContribSave} className="space-y-4">
                       <Select label="Project" hint="প্রকল্প নির্বাচন করুন" value={contribForm.project_id} onChange={e => setContribForm({...contribForm, project_id: e.target.value})} required>
                           <option value="">Select Project</option>{state.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                       </Select>
                       <Select label="Person" hint="ব্যক্তি নির্বাচন করুন" value={contribForm.user_id} onChange={e => setContribForm({...contribForm, user_id: e.target.value})} required>
                           <option value="">Select Person</option>{state.people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                       </Select>
                       <Input label="Role" hint="ভূমিকা" value={contribForm.role} onChange={e => setContribForm({...contribForm, role: e.target.value})} required />
                       <Select label="Share Type" hint="শেয়ারের ধরণ" value={contribForm.share_type} onChange={e => setContribForm({...contribForm, share_type: e.target.value as 'percentage' | 'fixed'})}>
                           <option value="percentage">Percentage</option><option value="fixed">Fixed</option>
                       </Select>
                       <Input label="Share Value" type="number" hint="শেয়ারের মান" value={contribForm.share_value} onChange={e => setContribForm({...contribForm, share_value: e.target.value})} required />
                       <Input label="Currency" hint="মুদ্রা" value={contribForm.currency} onChange={e => setContribForm({...contribForm, currency: e.target.value.toUpperCase()})} required />
                        <div className="flex gap-2">
                           <Button type="submit">{editingContributor ? 'Update' : 'Save'}</Button>
                           {editingContributor && <Button variant="ghost" type="button" onClick={() => setEditingContributor(null)}>Cancel</Button>}
                        </div>
                    </form>
                </Card>
                <Card>
                    <h3 className="font-bold text-lg mb-4">Contributors List</h3>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr><th className="px-6 py-3">Project</th><th className="px-6 py-3">Person</th><th className="px-6 py-3">Share</th><th className="px-6 py-3 text-right">Actions</th></tr>
                            </thead>
                            <tbody>
                                {state.contributors.map(c => {
                                    const project = findById(state.projects, c.project_id);
                                    const person = findById(state.people, c.user_id);
                                    return (
                                        <tr key={c.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                            <td className="px-6 py-4">{project?.name || 'N/A'}</td>
                                            <td className="px-6 py-4">{person?.name || 'N/A'}</td>
                                            <td className="px-6 py-4">{c.share_type === 'percentage' ? `${c.share_value}%` : money(c.share_value, c.currency)}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2 justify-end">
                                                    <IconButton title="Export Contributor" onClick={() => handleExportRecord(c, 'contributor')}><ExportIcon /></IconButton>
                                                    <IconButton title="Edit Contributor" onClick={() => setEditingContributor(c)}><EditIcon /></IconButton>
                                                    <IconButton title="Delete Contributor" onClick={() => handleContribDelete(c.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

// --- SECTION: Tasks ---
const Tasks: FC = () => {
    const { state, dispatch } = useAppContext();
    const { tasks, people, projects } = state;
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [formState, setFormState] = useState({ description: '', due_date: new Date().toISOString().split('T')[0], assigned_to_id: '', status: 'To Do' as TaskStatus, priority: 'Medium' as TaskPriority, project_id: '' });
    type SortableKeys = keyof Task | 'project' | 'assignee';
    const [sortConfig, setSortConfig] = useState<{ key: SortableKeys; direction: 'ascending' | 'descending' } | null>({ key: 'due_date', direction: 'ascending' });

    useEffect(() => {
        if (editingTask) {
            setFormState({
                description: editingTask.description,
                due_date: editingTask.due_date,
                assigned_to_id: editingTask.assigned_to_id,
                status: editingTask.status,
                priority: editingTask.priority,
                project_id: editingTask.project_id || ''
            });
        } else {
            setFormState({ description: '', due_date: new Date().toISOString().split('T')[0], assigned_to_id: '', status: 'To Do', priority: 'Medium', project_id: '' });
        }
    }, [editingTask]);

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!formState.description || !formState.assigned_to_id) {
            alert('Description and Assigned To are required.');
            return;
        }
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'tasks',
                data: { ...formState, id: editingTask?.id || generateId('task') },
            },
        });
        setEditingTask(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'tasks', id } });
        }
    };
    
    const priorityOrder: Record<TaskPriority, number> = { 'High': 3, 'Medium': 2, 'Low': 1 };

    const sortedTasks = useMemo(() => {
        let sortableTasks = [...tasks];
        if (sortConfig !== null) {
            sortableTasks.sort((a, b) => {
                let aValue: string | number, bValue: string | number;
                if (sortConfig.key === 'project') {
                    aValue = findById(projects, a.project_id || '')?.name || '';
                    bValue = findById(projects, b.project_id || '')?.name || '';
                } else if (sortConfig.key === 'assignee') {
                     aValue = findById(people, a.assigned_to_id)?.name || '';
                     bValue = findById(people, b.assigned_to_id)?.name || '';
                } else if (sortConfig.key === 'priority') {
                    aValue = priorityOrder[a.priority];
                    bValue = priorityOrder[b.priority];
                } else {
                     aValue = a[sortConfig.key as keyof Task];
                     bValue = b[sortConfig.key as keyof Task];
                }
                
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableTasks;
    }, [tasks, sortConfig, projects, people]);

    const requestSort = (key: SortableKeys) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };
    
    const getSortIndicator = (key: SortableKeys) => {
        if (!sortConfig || sortConfig.key !== key) return '↕';
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    }

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="font-bold text-lg mb-4">{editingTask ? 'Edit Task' : 'Add New Task'}</h3>
                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="md:col-span-2 lg:col-span-4">
                        <label className="block text-sm font-medium text-slate-400">Description</label>
                        <textarea value={formState.description} onChange={e => setFormState({...formState, description: e.target.value})} required className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" rows={3}></textarea>
                        <p className="mt-1 text-xs text-slate-500">কাজের বিবরণ</p>
                    </div>
                    <Select label="Project (Optional)" hint="প্রকল্প (ঐচ্ছিক)" value={formState.project_id} onChange={e => setFormState({...formState, project_id: e.target.value})}>
                        <option value="">None</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                    <Select label="Assigned To" hint="বরাদ্দকৃত ব্যক্তি" value={formState.assigned_to_id} onChange={e => setFormState({...formState, assigned_to_id: e.target.value})} required>
                        <option value="">Select Person</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                    <Input label="Due Date" type="date" hint="শেষ তারিখ" value={formState.due_date} onChange={e => setFormState({...formState, due_date: e.target.value})} required />
                    <Select label="Status" hint="অবস্থা" value={formState.status} onChange={e => setFormState({...formState, status: e.target.value as TaskStatus})}>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                    </Select>
                     <Select label="Priority" hint="গুরুত্ব" value={formState.priority} onChange={e => setFormState({...formState, priority: e.target.value as TaskPriority})}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </Select>
                    <div className="flex gap-2 items-end md:col-start-1">
                        <Button type="submit">{editingTask ? 'Update Task' : 'Save Task'}</Button>
                        {editingTask && <Button variant="ghost" type="button" onClick={() => setEditingTask(null)}>Cancel</Button>}
                    </div>
                </form>
            </Card>
            <Card>
                <h3 className="font-bold text-lg mb-4">Tasks List</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('description')}>Description {getSortIndicator('description')}</th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('project')}>Project {getSortIndicator('project')}</th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('assignee')}>Assigned To {getSortIndicator('assignee')}</th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('due_date')}>Due Date {getSortIndicator('due_date')}</th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('status')}>Status {getSortIndicator('status')}</th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => requestSort('priority')}>Priority {getSortIndicator('priority')}</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedTasks.map(task => {
                                const assignedPerson = findById(people, task.assigned_to_id);
                                const project = findById(projects, task.project_id || '');
                                const statusPillVariant: Record<TaskStatus, PillProps['variant']> = { 'To Do': 'default', 'In Progress': 'warn', 'Done': 'ok' };
                                const priorityPillVariant: Record<TaskPriority, PillProps['variant']> = { 'Low': 'ok', 'Medium': 'warn', 'High': 'bad' };
                                return (
                                    <tr key={task.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                        <td className="px-6 py-4 font-medium text-white whitespace-pre-wrap">{task.description}</td>
                                        <td className="px-6 py-4">{project?.name || '—'}</td>
                                        <td className="px-6 py-4">{assignedPerson?.name || <span className="text-slate-500">Unassigned</span>}</td>
                                        <td className="px-6 py-4">{new Date(task.due_date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4"><Pill variant={statusPillVariant[task.status]}>{task.status}</Pill></td>
                                        <td className="px-6 py-4"><Pill variant={priorityPillVariant[task.priority]}>{task.priority}</Pill></td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2 justify-end">
                                                <IconButton title="Export Task" onClick={() => handleExportRecord(task, 'task')}><ExportIcon /></IconButton>
                                                <IconButton title="Edit Task" onClick={() => setEditingTask(task)}><EditIcon /></IconButton>
                                                <IconButton title="Delete Task" onClick={() => handleDelete(task.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {tasks.length === 0 && <p className="text-center text-slate-500 py-4">No tasks yet.</p>}
                </div>
            </Card>
        </div>
    );
};

// --- SECTION: Payments ---
const Payments: FC = () => {
    const { state, dispatch } = useAppContext();
    const { projects, people, settings, rates } = state;
    const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
    const initialFormState = { project_id: projects[0]?.id || '', amount: '', currency: 'USD', to_user_id: people.find(p=>p.role === 'CEO')?.id || '', channel: 'Upwork', fee: '', received_at: new Date().toISOString().split('T')[0], rate_override: '' };
    const [formState, setFormState] = useState(initialFormState);

    useEffect(() => {
        if (editingPayment) {
            setFormState({
                ...editingPayment, amount: String(editingPayment.amount), fee: String(editingPayment.fee), rate_override: String(editingPayment.rate_override || '')
            });
        } else {
            setFormState(initialFormState);
        }
    }, [editingPayment, projects, people]);

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'payments',
                data: {
                    ...formState, id: editingPayment?.id || generateId('pay'), amount: parseFloat(formState.amount), fee: parseFloat(formState.fee), rate_override: formState.rate_override ? parseFloat(formState.rate_override) : undefined
                },
            },
        });
        setEditingPayment(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this payment?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'payments', id } });
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="font-bold text-lg mb-4">{editingPayment ? 'Edit Payment' : 'Add New Payment'}</h3>
                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Select label="Project" hint="প্রকল্প" value={formState.project_id} onChange={e => setFormState({...formState, project_id: e.target.value})} required>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Select label="Receiver (CEO)" hint="গ্রহীতা" value={formState.to_user_id} onChange={e => setFormState({...formState, to_user_id: e.target.value})} required>{people.filter(p => p.role === 'CEO').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Input label="Amount" type="number" hint="টাকার পরিমাণ" value={formState.amount} onChange={e => setFormState({...formState, amount: e.target.value})} required/>
                    <Input label="Currency" hint="মুদ্রা" value={formState.currency} onChange={e => setFormState({...formState, currency: e.target.value.toUpperCase()})} required/>
                    <Input label="Channel" list="channels" hint="চ্যানেল" value={formState.channel} onChange={e => setFormState({...formState, channel: e.target.value})} required/><datalist id="channels"><option value="Upwork"/><option value="Fiverr"/><option value="Payoneer"/><option value="Wise"/><option value="Bank Transfer"/><option value="PayPal"/></datalist>
                    <Input label="Fee" type="number" hint="ফি" value={formState.fee} onChange={e => setFormState({...formState, fee: e.target.value})} required/>
                    <Input label="Date" type="date" hint="তারিখ" value={formState.received_at} onChange={e => setFormState({...formState, received_at: e.target.value})} required/>
                    <Input label="Rate Override" type="number" hint="বিশেষ রেট (ঐচ্ছিক)" value={formState.rate_override} onChange={e => setFormState({...formState, rate_override: e.target.value})}/>
                    <div className="flex gap-2 items-end">
                        <Button type="submit">{editingPayment ? 'Update' : 'Save'}</Button>
                        {editingPayment && <Button variant="ghost" type="button" onClick={() => setEditingPayment(null)}>Cancel</Button>}
                    </div>
                </form>
            </Card>
            <Card>
                <h3 className="font-bold text-lg mb-4">Payments List</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Project</th><th className="px-6 py-3">Amount</th><th className="px-6 py-3">Net Base Value</th><th className="px-6 py-3 text-right">Actions</th></tr>
                        </thead>
                        <tbody>
                            {state.payments.map(p => {
                                const project = findById(projects, p.project_id);
                                const baseValue = toBase(p.amount - p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override);
                                return (
                                <tr key={p.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4">{new Date(p.received_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{project?.name || 'N/A'}</td>
                                    <td className="px-6 py-4">{money(p.amount, p.currency)}</td>
                                    <td className="px-6 py-4 font-semibold">{money(baseValue, settings.base_currency)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2 justify-end">
                                            <IconButton title="Export Payment" onClick={() => handleExportRecord(p, 'payment')}><ExportIcon /></IconButton>
                                            <IconButton title="Edit Payment" onClick={() => setEditingPayment(p)}><EditIcon /></IconButton>
                                            <IconButton title="Delete Payment" onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                        </div>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- SECTION: Expenses ---
const Expenses: FC = () => {
    const { state, dispatch } = useAppContext();
    const { projects, people, settings, rates } = state;
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const initialFormState = { project_id: '', paid_by_user_id: people[0]?.id || '', amount: '', currency: 'BDT', date: new Date().toISOString().split('T')[0], reason: '', beneficiary_user_id: ''};
    const [formState, setFormState] = useState(initialFormState);
    
    useEffect(() => {
        if(editingExpense) {
            setFormState({
                project_id: editingExpense.project_id || '',
                paid_by_user_id: editingExpense.paid_by_user_id,
                amount: String(editingExpense.amount),
                currency: editingExpense.currency,
                date: editingExpense.date,
                reason: editingExpense.reason,
                beneficiary_user_id: editingExpense.beneficiary_user_id || ''
            });
        } else {
            setFormState(initialFormState);
        }
    }, [editingExpense, people, initialFormState]);
    
    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch({
            type: 'SAVE_ENTITY',
            payload: {
                entity: 'expenses',
                data: { ...formState, id: editingExpense?.id || generateId('exp'), amount: parseFloat(formState.amount)}
            }
        });
        setEditingExpense(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'expenses', id } });
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="font-bold text-lg mb-4">{editingExpense ? 'Edit Expense' : 'Add New Expense'}</h3>
                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Select label="Project (Optional)" hint="প্রকল্প (ঐচ্ছিক)" value={formState.project_id} onChange={e => setFormState({...formState, project_id: e.target.value})}><option value="">None</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Select label="Paid By" hint="কে দিয়েছে" value={formState.paid_by_user_id} onChange={e => setFormState({...formState, paid_by_user_id: e.target.value})} required>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Input label="Amount" type="number" hint="টাকার পরিমাণ" value={formState.amount} onChange={e => setFormState({...formState, amount: e.target.value})} required />
                    <Input label="Currency" hint="মুদ্রা" value={formState.currency} onChange={e => setFormState({...formState, currency: e.target.value.toUpperCase()})} required/>
                    <Input label="Date" type="date" hint="তারিখ" value={formState.date} onChange={e => setFormState({...formState, date: e.target.value})} required />
                    <Input label="Reason" hint="কারণ" value={formState.reason} onChange={e => setFormState({...formState, reason: e.target.value})} required />
                    <Select label="Beneficiary (Optional)" hint="সুবিধাভোগী (ঐচ্ছিক)" value={formState.beneficiary_user_id} onChange={e => setFormState({...formState, beneficiary_user_id: e.target.value})}><option value="">None</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <div className="flex gap-2 items-end">
                        <Button type="submit">{editingExpense ? 'Update' : 'Save'}</Button>
                        {editingExpense && <Button variant="ghost" type="button" onClick={() => setEditingExpense(null)}>Cancel</Button>}
                    </div>
                </form>
            </Card>
            <Card>
                <h3 className="font-bold text-lg mb-4">Expenses List</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Paid By</th><th className="px-6 py-3">Amount</th><th className="px-6 py-3">Base Value</th><th className="px-6 py-3">Reason</th><th className="px-6 py-3 text-right">Actions</th></tr>
                        </thead>
                        <tbody>
                            {state.expenses.map(e => {
                                const paidBy = findById(people, e.paid_by_user_id);
                                const baseValue = toBase(e.amount, e.currency, e.date, rates, settings.base_currency);
                                return (
                                <tr key={e.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4">{new Date(e.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{paidBy?.name || 'N/A'}</td>
                                    <td className="px-6 py-4">{money(e.amount, e.currency)}</td>
                                    <td className="px-6 py-4 font-semibold">{money(baseValue, settings.base_currency)}</td>
                                    <td className="px-6 py-4">{e.reason}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2 justify-end">
                                            <IconButton title="Export Expense" onClick={() => handleExportRecord(e, 'expense')}><ExportIcon /></IconButton>
                                            <IconButton title="Edit Expense" onClick={() => setEditingExpense(e)}><EditIcon /></IconButton>
                                            <IconButton title="Delete Expense" onClick={() => handleDelete(e.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                        </div>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- SECTION: Invoices (REBUILT & FIXED) ---

const AddClientModal: FC<{ isOpen: boolean; onClose: () => void; onClientAdded: (clientId: string) => void }> = ({ isOpen, onClose, onClientAdded }) => {
    const { dispatch } = useAppContext();
    const [formState, setFormState] = useState({ name: '', company: '', email: '', address: '' });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        const newClientId = generateId('cli');
        dispatch({
            type: 'SAVE_ENTITY',
            payload: { entity: 'clients', data: { id: newClientId, ...formState } }
        });
        onClientAdded(newClientId);
        setFormState({ name: '', company: '', email: '', address: '' }); // Reset form
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Client">
            <form onSubmit={handleSave} className="space-y-4">
                <Input label="Client/Contact Name" value={formState.name} onChange={e => setFormState({...formState, name: e.target.value})} required />
                <Input label="Company Name" value={formState.company} onChange={e => setFormState({...formState, company: e.target.value})} />
                <Input label="Email" type="email" value={formState.email} onChange={e => setFormState({...formState, email: e.target.value})} />
                <Input label="Address" value={formState.address} onChange={e => setFormState({...formState, address: e.target.value})} />
                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button type="submit">Save Client</Button>
                </div>
            </form>
        </Modal>
    );
};

const RecordPreview: FC<{ record: Partial<Invoice>; client?: Client; person?: Person; settings: Settings }> = ({ record, client, person, settings }) => {
    const { subtotal, taxAmount, total } = useMemo(() => {
        if (record.type !== 'Client Invoice') {
             const totalAmount = record.amount || 0;
             return { subtotal: totalAmount, taxAmount: 0, total: totalAmount };
        }
        const sub = (record.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
        const tax = sub * ((Number(record.taxRate) || 0) / 100);
        return { subtotal: sub, taxAmount: tax, total: sub + tax };
    }, [record]);
    
    const billFromName = record.billFromName || settings.company_name;
    const billFromAddress = record.billFromAddress || settings.company_address;

    const titles: Record<RecordType, string> = {
        'Client Invoice': 'INVOICE',
        'Payment Voucher': 'PAYMENT VOUCHER',
        'Expense Voucher': 'EXPENSE VOUCHER'
    };
    const title = record.type ? titles[record.type] : 'INVOICE';

    return (
        <div className="bg-white text-black rounded-lg p-8 shadow-2xl printable-area print-bg-white print-text-black w-full">
            <div className="flex justify-between items-start pb-8 border-b">
                <div>
                    <h2 className="text-2xl font-bold">{billFromName}</h2>
                    <p className="text-slate-600 whitespace-pre-wrap">{billFromAddress}</p>
                </div>
                <div className="text-right">
                    <h1 className="text-4xl font-bold uppercase text-blue-600">{title}</h1>
                    <p className="text-slate-600"># {record.invoiceNumber}</p>
                </div>
            </div>

            {record.type === 'Client Invoice' && (
                <div className="flex justify-between items-start pt-8">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase">Bill To</h3>
                        <p className="font-bold">{client?.name}</p>
                        <p className="text-slate-600 whitespace-pre-wrap">{client?.address}</p>
                    </div>
                    <div className="text-right">
                        <div className="mb-2"><p className="text-sm font-semibold text-slate-500 uppercase">Issue Date</p><p>{new Date(record.issueDate || Date.now()).toLocaleDateString()}</p></div>
                        <div><p className="text-sm font-semibold text-slate-500 uppercase">Due Date</p><p>{new Date(record.dueDate || Date.now()).toLocaleDateString()}</p></div>
                    </div>
                </div>
            )}

            {(record.type === 'Payment Voucher' || record.type === 'Expense Voucher') && (
                 <div className="flex justify-between items-start pt-8">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase">{record.type === 'Payment Voucher' ? 'Paid To' : 'Payee'}</h3>
                        <p className="font-bold">{record.type === 'Payment Voucher' ? person?.name : record.payee}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-semibold text-slate-500 uppercase">Issue Date</p>
                        <p>{new Date(record.issueDate || Date.now()).toLocaleDateString()}</p>
                    </div>
                 </div>
            )}
            
            {record.type === 'Client Invoice' && (
                 <div className="mt-8">
                    <table className="w-full text-left">
                        <thead className="bg-blue-600 text-white"><tr><th className="p-3">Description</th><th className="p-3 text-right">Qty</th><th className="p-3 text-right">Rate</th><th className="p-3 text-right">Total</th></tr></thead>
                        <tbody>
                        {(record.items || []).map(item => (
                            <tr key={item.id} className="border-b"><td className="p-3">{item.description}</td><td className="p-3 text-right">{item.quantity}</td><td className="p-3 text-right">{item.rate.toFixed(2)}</td><td className="p-3 text-right">{(item.quantity * item.rate).toFixed(2)}</td></tr>
                        ))}
                        </tbody>
                    </table>
                 </div>
            )}
            
            {(record.type === 'Payment Voucher' || record.type === 'Expense Voucher') && (
                <div className="mt-8">
                    <table className="w-full text-left">
                        <thead className="bg-blue-600 text-white"><tr><th className="p-3">Description</th><th className="p-3 text-right">Amount</th></tr></thead>
                        <tbody><tr className="border-b"><td className="p-3">{record.reason}</td><td className="p-3 text-right font-bold">{total.toFixed(2)}</td></tr></tbody>
                    </table>
                </div>
            )}


            <div className="flex justify-end mt-8">
                <div className="w-full max-w-xs space-y-2 text-slate-800">
                    {record.type === 'Client Invoice' && <>
                        <div className="flex justify-between"><span>Subtotal:</span><span>{subtotal.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Tax ({(record.taxRate || 0)}%)</span><span>{taxAmount.toFixed(2)}</span></div>
                    </>}
                    <div className="flex justify-between font-bold text-xl border-t border-slate-300 pt-2"><span>Total:</span><span>{total.toFixed(2)}</span></div>
                </div>
            </div>
            <div className="mt-8 border-t pt-8">
                <h4 className="font-semibold text-slate-500">Notes</h4>
                <p className="text-slate-600">{record.notes}</p>
            </div>
        </div>
    );
}

const RecordForm: FC<{ recordId: string | null; onBack: () => void; }> = ({ recordId, onBack }) => {
    const { state, dispatch } = useAppContext();
    const { settings, clients, invoices, people } = state;
    const isEditing = recordId !== null;
    const recordToEdit = useMemo(() => isEditing ? findById(invoices, recordId) : null, [isEditing, recordId, invoices]);
    
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);

    const getInitialFormState = (type: RecordType = 'Client Invoice'): Invoice => {
        const baseState = {
            id: '',
            type,
            status: 'Draft' as InvoiceStatus,
            issueDate: new Date().toISOString().split('T')[0],
            currency: settings.base_currency,
            notes: settings.invoice_terms || '',
            category: 'Client Services' as InvoiceCategory,
            projectId: '',
        };

        if (type === 'Client Invoice') {
            return {
                ...baseState,
                invoiceNumber: getNextRecordNumber(invoices, 'Client Invoice'),
                clientId: '',
                items: [{ id: generateId('item'), description: '', quantity: 1, rate: 0 }],
                taxRate: 0,
                billFromName: settings.company_name || '',
                billFromAddress: settings.company_address || '',
                dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                terms: settings.invoice_terms || '',
                recurring: false,
            };
        }
        if (type === 'Payment Voucher') {
             return {
                ...baseState,
                invoiceNumber: getNextRecordNumber(invoices, 'Payment Voucher'),
                personId: '',
                amount: 0,
                reason: '',
             };
        }
        // Expense Voucher
        return {
            ...baseState,
            invoiceNumber: getNextRecordNumber(invoices, 'Expense Voucher'),
            payee: '',
            amount: 0,
            reason: '',
        };
    };

    const [formState, setFormState] = useState<Invoice>(getInitialFormState());

    useEffect(() => {
        if (isEditing && recordToEdit) {
            setFormState(recordToEdit);
        } else {
            setFormState(getInitialFormState());
        }
    }, [isEditing, recordToEdit, invoices, settings]);
    
    const handleFormChange = (field: keyof Invoice, value: any) => setFormState(prev => ({ ...prev, [field]: value }));
    const handleTypeChange = (newType: RecordType) => setFormState(getInitialFormState(newType));
    
    const handleItemChange = (index: number, field: keyof InvoiceItem, value: string | number) => {
        if(formState.items){
            const newItems = [...formState.items];
            (newItems[index] as any)[field] = value;
            handleFormChange('items', newItems);
        }
    };
    
    const addItem = () => handleFormChange('items', [...(formState.items || []), { id: generateId('item'), description: '', quantity: 1, rate: 0 }]);
    const removeItem = (id: string) => handleFormChange('items', (formState.items || []).filter(item => item.id !== id));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formState.type === 'Client Invoice' && !formState.clientId) {
            alert('Please select a client.');
            return;
        }
        dispatch({
            type: 'SAVE_ENTITY',
            payload: { entity: 'invoices', data: { ...formState, id: recordId || generateId('rec') } }
        });
        onBack();
    };
    
    const selectedClient = useMemo(() => findById(clients, formState.clientId || ''), [clients, formState.clientId]);
    const selectedPerson = useMemo(() => findById(people, formState.personId || ''), [people, formState.personId]);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <AddClientModal 
                isOpen={isClientModalOpen} 
                onClose={() => setIsClientModalOpen(false)}
                onClientAdded={(newClientId) => handleFormChange('clientId', newClientId)}
            />
            <div className="flex justify-between items-center no-print">
                <h2 className="text-2xl font-bold text-white">Record Details</h2>
                <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={onBack}>Cancel</Button>
                    <Button type="submit">{isEditing ? 'Update Record' : 'Save Record'}</Button>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    <Card>
                       <Select label="Type of Record" value={formState.type} onChange={e => handleTypeChange(e.target.value as RecordType)}>
                            <option value="Client Invoice">Client Invoice</option>
                            <option value="Payment Voucher">Payment Voucher</option>
                            <option value="Expense Voucher">Expense Voucher</option>
                        </Select>
                    </Card>

                    {formState.type === 'Client Invoice' && (
                      <>
                        <Card>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Bill To</h4>
                                    <Select label="" value={formState.clientId} onChange={e => handleFormChange('clientId', e.target.value)}>
                                        <option value="">-- Select a client --</option>
                                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </Select>
                                    <button type="button" onClick={() => setIsClientModalOpen(true)} className="text-blue-400 text-sm mt-2 hover:underline">+ Add New</button>
                                </div>
                                 <div>
                                    <h4 className="font-semibold mb-2">Bill From</h4>
                                    <p className="text-xs text-slate-400 mb-2">Based on your company Profile. Overwrite for this invoice only.</p>
                                    <Input label="" placeholder="Company Name" value={formState.billFromName} onChange={e => handleFormChange('billFromName', e.target.value)} />
                                    <textarea placeholder="Company Address" value={formState.billFromAddress} onChange={e => handleFormChange('billFromAddress', e.target.value)} className="mt-2 block w-full bg-slate-700 border border-slate-600 rounded-md" rows={2}/>
                                </div>
                            </div>
                        </Card>
                        <Card>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
                                 <Input label="Invoice Number" value={formState.invoiceNumber} onChange={e => handleFormChange('invoiceNumber', e.target.value)} disabled/>
                                 <Input label="Issue Date" type="date" value={formState.issueDate} onChange={e => handleFormChange('issueDate', e.target.value)} />
                                 <Input label="Due Date" type="date" value={formState.dueDate} onChange={e => handleFormChange('dueDate', e.target.value)} />
                                 <Select label="Status" value={formState.status} onChange={e => handleFormChange('status', e.target.value)}>
                                     <option value="Draft">Draft</option><option value="Sent">Sent</option><option value="Paid">Paid</option><option value="Unpaid">Unpaid</option>
                                 </Select>
                            </div>
                        </Card>
                         <Card>
                            <h4 className="font-semibold mb-2">Line Items</h4>
                            {(formState.items || []).map((item, index) => (
                                <div key={item.id} className="grid grid-cols-12 gap-2 items-center mb-2">
                                    <div className="col-span-6">
                                        {index === 0 && <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>}
                                        <input value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} placeholder="Service or Product" className="block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3"/>
                                    </div>
                                    <div className="col-span-2">
                                        {index === 0 && <label className="block text-sm font-medium text-slate-400 mb-1">Qty</label>}
                                        <input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', Number(e.target.value))} className="block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3" placeholder="1"/>
                                    </div>
                                    <div className="col-span-2">
                                         {index === 0 && <label className="block text-sm font-medium text-slate-400 mb-1">Rate</label>}
                                        <input type="number" value={item.rate} onChange={e => handleItemChange(index, 'rate', Number(e.target.value))} className="block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3" placeholder="100.00"/>
                                    </div>
                                     <div className="col-span-2 self-end">
                                        <Button type="button" variant="bad" onClick={() => removeItem(item.id)} className="w-full">X</Button>
                                    </div>
                                </div>
                            ))}
                            <Button type="button" variant="ghost" onClick={addItem} className="mt-2">+ Add Item</Button>
                         </Card>
                          <Card>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-slate-400 mb-1">Terms & Conditions</label><textarea value={formState.terms} onChange={e => handleFormChange('terms', e.target.value)} className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md" rows={3}/></div>
                                 <div><Input label="Tax Rate (%)" type="number" value={formState.taxRate} onChange={e => handleFormChange('taxRate', Number(e.target.value))} /></div>
                            </div>
                          </Card>
                      </>
                    )}

                    {(formState.type === 'Payment Voucher' || formState.type === 'Expense Voucher') && (
                        <Card className="space-y-4">
                            <Input label="Record Number" value={formState.invoiceNumber} disabled />
                            <Input label="Issue Date" type="date" value={formState.issueDate} onChange={e => handleFormChange('issueDate', e.target.value)} />
                             {formState.type === 'Payment Voucher' && (
                                <Select label="Person (Payee)" value={formState.personId} onChange={e => handleFormChange('personId', e.target.value)}>
                                    <option value="">-- Select Person --</option>
                                    {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </Select>
                             )}
                              {formState.type === 'Expense Voucher' && (
                                <Input label="Payee" placeholder="e.g., Office Depot" value={formState.payee} onChange={e => handleFormChange('payee', e.target.value)} />
                              )}
                             <Input label="Amount" type="number" value={formState.amount} onChange={e => handleFormChange('amount', Number(e.target.value))} />
                             <Input label="Reason / Description" value={formState.reason} onChange={e => handleFormChange('reason', e.target.value)} />
                        </Card>
                    )}
                </div>
                <div className="lg:col-span-2">
                     <RecordPreview record={formState} client={selectedClient} person={selectedPerson} settings={settings} />
                </div>
            </div>
        </form>
    )
};

const Invoices: FC = () => {
    const { state, dispatch } = useAppContext();
    const [view, setView] = useState<'list' | 'form' | 'detail'>('list');
    const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
    const importInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const tempId = localStorage.getItem('temp_invoice_id');
        if (tempId) {
            setSelectedRecordId(tempId);
            setView('detail');
            localStorage.removeItem('temp_invoice_id');
        }
    }, []);

    const handleCreate = () => { setSelectedRecordId(null); setView('form'); };
    const handleEdit = (id: string) => { setSelectedRecordId(id); setView('form'); };
    const handleView = (id: string) => { setSelectedRecordId(id); setView('detail'); };
    const handleBack = () => { setSelectedRecordId(null); setView('list'); };
    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            dispatch({ type: 'DELETE_ENTITY', payload: { entity: 'invoices', id } });
            if (id === selectedRecordId) handleBack();
        }
    }

    const handleExportRecords = () => {
        const dataStr = JSON.stringify(state.invoices, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', 'financial-records.json');
        linkElement.click();
    };

    const handleImportRecords = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target?.result as string);
                    if (Array.isArray(importedData)) {
                         dispatch({ type: 'MERGE_INVOICES', payload: importedData });
                    } else {
                        throw new Error("Invalid format: JSON file should contain an array of records.");
                    }
                } catch (error) {
                    alert(`Error importing data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            };
            reader.readAsText(file);
        }
    };


    const InvoiceList = () => {
         const statusPillVariant: Record<InvoiceStatus, PillProps['variant']> = { Draft: 'default', Sent: 'info', Paid: 'ok', Overdue: 'bad', Unpaid: 'warn' };
        return (
            <Card>
                <div className="flex flex-wrap gap-4 justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">All Financial Records</h3>
                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={handleExportRecords}>Export Records</Button>
                        <Button variant="ghost" onClick={() => importInputRef.current?.click()}>Import Records</Button>
                        <input type="file" ref={importInputRef} onChange={handleImportRecords} className="hidden" accept=".json" />
                        <Button onClick={handleCreate}>Create New Record</Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3">Number</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Client/Payee</th>
                                <th className="px-6 py-3">Issue Date</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.invoices.map(rec => {
                                const client = findById(state.clients, rec.clientId || '');
                                const person = findById(state.people, rec.personId || '');
                                let displayStatus: InvoiceStatus = rec.status;
                                if (rec.type === 'Client Invoice' && rec.status === 'Sent' && rec.dueDate && new Date(rec.dueDate) < new Date()) {
                                    displayStatus = 'Overdue';
                                }
                                let displayName = 'N/A';
                                if (rec.type === 'Client Invoice') displayName = client?.name || 'N/A';
                                else if (rec.type === 'Payment Voucher') displayName = person?.name || 'N/A';
                                else if (rec.type === 'Expense Voucher') displayName = rec.payee || 'N/A';

                                return (
                                <tr key={rec.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-white">{rec.invoiceNumber}</td>
                                    <td className="px-6 py-4"><Pill variant="default">{rec.type}</Pill></td>
                                    <td className="px-6 py-4">{displayName}</td>
                                    <td className="px-6 py-4">{new Date(rec.issueDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 font-semibold">{money(calculateRecordTotal(rec), rec.currency)}</td>
                                    <td className="px-6 py-4"><Pill variant={statusPillVariant[displayStatus]}>{displayStatus}</Pill></td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2 justify-end">
                                            <IconButton title="View Record" onClick={() => handleView(rec.id)}><ViewIcon /></IconButton>
                                            <IconButton title="Print Record" onClick={() => { handleView(rec.id); setTimeout(() => window.print(), 100); }}><PrintIcon /></IconButton>
                                            <IconButton title="Export Record" onClick={() => handleExportRecord(rec, 'record')}><ExportIcon /></IconButton>
                                            <IconButton title="Edit Record" onClick={() => handleEdit(rec.id)}><EditIcon /></IconButton>
                                            <IconButton title="Delete Record" onClick={() => handleDelete(rec.id)} className="text-red-500 hover:text-red-400"><DeleteIcon /></IconButton>
                                        </div>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                    {state.invoices.length === 0 && <p className="text-center text-slate-500 py-4">No records yet.</p>}
                </div>
            </Card>
        );
    };

    const RecordDetail: FC<{ recordId: string }> = ({ recordId }) => {
        const record = findById(state.invoices, recordId);
        const client = record ? findById(state.clients, record.clientId || '') : undefined;
        const person = record ? findById(state.people, record.personId || '') : undefined;

        if (!record) return <div>Record not found.</div>;
        
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center no-print">
                    <Button variant="ghost" onClick={handleBack}>&larr; Back to List</Button>
                    <div className="flex gap-2">
                        <Button onClick={() => window.print()}>Print / Save as PDF</Button>
                        <Button onClick={() => handleEdit(record.id)}>Edit Record</Button>
                    </div>
                </div>
                <RecordPreview record={record} client={client} person={person} settings={state.settings} />
            </div>
        );
    };
    
    switch (view) {
        case 'form': return <RecordForm recordId={selectedRecordId} onBack={handleBack} />;
        case 'detail': return selectedRecordId ? <RecordDetail recordId={selectedRecordId} /> : <InvoiceList />;
        default: return <InvoiceList />;
    }
}


// --- SECTION: Reports ---
const Reports: FC = () => {
    const { state } = useAppContext();
    const { projects, payments, expenses, contributors, people, rates, settings } = state;
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null);

    const settlementData = useMemo(() => {
        if (!selectedProjectId) return null;
        const projectPayments = payments.filter(p => p.project_id === selectedProjectId);
        const projectExpenses = expenses.filter(e => e.project_id === selectedProjectId);
        const projectContributors = contributors.filter(c => c.project_id === selectedProjectId);
        
        const grossIncome = projectPayments.reduce((sum, p) => sum + toBase(p.amount, p.currency, p.received_at, rates, settings.base_currency, p.rate_override), 0);
        const totalFees = projectPayments.reduce((sum, p) => sum + toBase(p.fee, p.currency, p.received_at, rates, settings.base_currency, p.rate_override), 0);
        const netIncome = grossIncome - totalFees;
        
        let remaining = netIncome;
        
        const workerAllocations = projectContributors.filter(c => findById(people, c.user_id)?.role === 'Worker').map(c => {
            let baseAllocation = 0;
            if (c.share_type === 'percentage') {
                baseAllocation = (netIncome * c.share_value) / 100;
            } else {
                baseAllocation = toBase(c.share_value, c.currency, new Date().toISOString(), rates, settings.base_currency);
            }
            remaining -= baseAllocation;
            return { ...c, baseAllocation };
        });

        const projectCEOs = projectContributors.filter(c => findById(people, c.user_id)?.role === 'CEO');
        const totalCEOPercentage = projectCEOs.reduce((sum, c) => c.share_type === 'percentage' ? sum + c.share_value : sum, 0);

        const projectExpenseTotal = projectExpenses.reduce((sum, e) => sum + toBase(e.amount, e.currency, e.date, rates, settings.base_currency), 0);

        const ceoAllocations = projectCEOs.map(c => {
            let baseAllocation = 0;
            if (c.share_type === 'percentage' && totalCEOPercentage > 0) {
                baseAllocation = (remaining * c.share_value) / totalCEOPercentage;
            } else if (c.share_type === 'fixed') {
                baseAllocation = toBase(c.share_value, c.currency, new Date().toISOString(), rates, settings.base_currency);
            }
            const expenseShare = projectCEOs.length > 0 ? projectExpenseTotal / projectCEOs.length : 0;
            const netBalance = baseAllocation - expenseShare;
            return { ...c, baseAllocation, expenseShare, netBalance };
        });
        
        const workerPayables = workerAllocations.map(wa => {
            const worker = findById(people, wa.user_id);
            const paidViaExpenses = expenses.filter(e => e.beneficiary_user_id === wa.user_id && e.project_id === selectedProjectId).reduce((sum, e) => sum + toBase(e.amount, e.currency, e.date, rates, settings.base_currency), 0);
            const due = wa.baseAllocation - paidViaExpenses;
            return { worker, allocated: wa.baseAllocation, paid: paidViaExpenses, due };
        });
        
        return { grossIncome, totalFees, netIncome, workerAllocations, remainingForCEOs: remaining, ceoAllocations, workerPayables };
    }, [selectedProjectId, payments, expenses, contributors, people, rates, settings]);
    
    return (
        <div className="space-y-6">
            <Card>
                <h3 className="font-bold text-lg mb-4">Project Settlement</h3>
                <Select label="Select Project" value={selectedProjectId || ''} onChange={e => setSelectedProjectId(e.target.value)}>
                    <option value="">-- Select a project --</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
            </Card>
            {settlementData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="space-y-4">
                        <h4 className="font-semibold text-md">Financial Summary</h4>
                        <div className="flex justify-between"><span>Gross Income:</span> <span>{money(settlementData.grossIncome, settings.base_currency)}</span></div>
                        <div className="flex justify-between"><span>Total Fees:</span> <span>{money(settlementData.totalFees, settings.base_currency)}</span></div>
                        <div className="flex justify-between font-bold border-t border-slate-700 pt-2"><span>Net Income:</span> <span>{money(settlementData.netIncome, settings.base_currency)}</span></div>
                    </Card>
                    <Card className="space-y-4">
                         <h4 className="font-semibold text-md">Worker Allocations</h4>
                        {settlementData.workerAllocations.map(wa => (
                            <div key={wa.id} className="flex justify-between">
                                <span>{findById(people, wa.user_id)?.name}:</span> 
                                <span className="font-semibold">{money(wa.baseAllocation, settings.base_currency)}</span>
                            </div>
                        ))}
                         <div className="flex justify-between font-bold border-t border-slate-700 pt-2"><span>Remaining for CEOs:</span> <span>{money(settlementData.remainingForCEOs, settings.base_currency)}</span></div>
                    </Card>
                    <Card className="lg:col-span-2">
                        <h4 className="font-semibold text-md mb-2">CEO Allocations</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr><th className="text-left p-2">CEO</th><th className="text-right p-2">Allocation</th><th className="text-right p-2">Expense Share</th><th className="text-right p-2">Net Balance</th></tr></thead>
                                <tbody>{settlementData.ceoAllocations.map(ca => (
                                    <tr key={ca.id} className="border-t border-slate-700">
                                        <td className="p-2">{findById(people, ca.user_id)?.name}</td>
                                        <td className="p-2 text-right">{money(ca.baseAllocation, settings.base_currency)}</td>
                                        <td className="p-2 text-right text-red-400">{money(ca.expenseShare, settings.base_currency)}</td>
                                        <td className="p-2 text-right font-bold"><Pill variant={ca.netBalance >= 0 ? 'ok' : 'bad'}>{money(ca.netBalance, settings.base_currency)}</Pill></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </Card>
                     <Card className="lg:col-span-2">
                        <h4 className="font-semibold text-md mb-2">Worker Payables</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr><th className="text-left p-2">Worker</th><th className="text-right p-2">Allocated</th><th className="text-right p-2">Paid</th><th className="text-right p-2">Due</th></tr></thead>
                                <tbody>{settlementData.workerPayables.map(wp => (
                                    <tr key={wp.worker?.id} className="border-t border-slate-700">
                                        <td className="p-2">{wp.worker?.name}</td>
                                        <td className="p-2 text-right">{money(wp.allocated, settings.base_currency)}</td>
                                        <td className="p-2 text-right">{money(wp.paid, settings.base_currency)}</td>
                                        <td className="p-2 text-right font-bold"><Pill variant={wp.due > 0 ? 'warn' : 'ok'}>{money(wp.due, settings.base_currency)}</Pill></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

// --- SECTION: Profile ---
const Profile: FC = () => {
    const { state, dispatch } = useAppContext();
    const [formState, setFormState] = useState(state.settings);

    useEffect(() => {
        setFormState(state.settings);
    }, [state.settings]);

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_SETTINGS', payload: formState });
        alert('Settings updated!');
    };

    const handleSettingsChange = (field: keyof Settings, value: string) => {
        dispatch({ type: 'UPDATE_SETTINGS', payload: { [field]: value } });
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <Card>
            <h3 className="font-bold text-lg mb-4">Company Profile</h3>
            <p className="text-sm text-slate-400 mb-6">This information will be displayed on your invoices.</p>
            <form onSubmit={handleSave} className="space-y-4">
                <Input
                    label="Company Name"
                    name="company_name"
                    value={formState.company_name || ''}
                    onChange={(e) => setFormState({...formState, company_name: e.target.value})}
                />
                 <Input
                    label="Company Tax ID"
                    name="company_tax_id"
                    value={formState.company_tax_id || ''}
                    onChange={(e) => setFormState({...formState, company_tax_id: e.target.value})}
                />
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Company Address</label>
                    <textarea
                        name="company_address"
                        value={formState.company_address || ''}
                        onChange={(e) => setFormState({...formState, company_address: e.target.value})}
                        className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Default Invoice Terms</label>
                    <textarea
                        name="invoice_terms"
                        value={formState.invoice_terms || ''}
                        onChange={(e) => setFormState({...formState, invoice_terms: e.target.value})}
                        className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                    />
                </div>
                <div className="pt-2">
                    <Button type="submit">Save Settings</Button>
                </div>
            </form>
        </Card>
        <Card>
             <h3 className="font-bold text-lg mb-4">Appearance</h3>
             <p className="text-sm text-slate-400 mb-6">Customize the look and feel of the application.</p>
             <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Accent Color</label>
                    <div className="flex flex-wrap gap-3">
                       {ACCENT_COLORS.map(color => (
                            <button
                                key={color.name}
                                onClick={() => handleSettingsChange('accentColor', color.name)}
                                className={`w-8 h-8 rounded-full ${color.className} transition-transform duration-150 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-white ${state.settings.accentColor === color.name ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800' : ''}`}
                                title={color.name.charAt(0).toUpperCase() + color.name.slice(1)}
                            />
                       ))}
                    </div>
                </div>
                <div>
                    <Select
                        label="Font Family"
                        value={state.settings.fontFamily || 'Inter'}
                        onChange={(e) => handleSettingsChange('fontFamily', e.target.value as FontFamily)}
                    >
                        {FONT_FAMILIES.map(font => (
                            <option key={font} value={font}>{font}</option>
                        ))}
                    </Select>
                </div>
             </div>
        </Card>
      </div>
    );
};


// --- MAIN APP COMPONENT ---
const AppContent: FC = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  
  const renderSection = () => {
    switch (activeTab) {
      case 'Dashboard': return <Dashboard />;
      case 'People': return <People />;
      case 'Clients': return <Clients setActiveTab={setActiveTab} />;
      case 'Projects': return <Projects />;
      case 'Tasks': return <Tasks />;
      case 'Payments': return <Payments />;
      case 'Expenses': return <Expenses />;
      case 'Invoices': return <Invoices />;
      case 'Reports': return <Reports />;
      case 'Profile': return <Profile />;
      default: return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
        <Header setActiveTab={setActiveTab} />
        <main>
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="mt-6">
                {renderSection()}
            </div>
        </main>
    </div>
  );
};

export default function App() {
  const initializer = (initialValue: AppState): AppState => {
      try {
          const item = window.localStorage.getItem(LOCAL_STORAGE_KEY);
          return item ? JSON.parse(item) : initialValue;
      } catch (error) {
          console.error(error);
          return initialValue;
      }
  };

  const [state, dispatch] = useReducer(appReducer, INITIAL_DATA, initializer);

  useEffect(() => {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  
  const theme = useMemo<Theme>(() => ({
      fontFamily: state.settings.fontFamily || 'Inter',
      accentColor: state.settings.accentColor || 'blue',
  }), [state.settings.fontFamily, state.settings.accentColor]);

  const fontClass = `font-${theme.fontFamily.toLowerCase()}`;

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <ThemeContext.Provider value={theme}>
        <div className={fontClass}>
            <AppContent />
        </div>
      </ThemeContext.Provider>
    </AppContext.Provider>
  );
}
