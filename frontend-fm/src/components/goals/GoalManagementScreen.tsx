import { useCallback, useEffect, useState, type FormEvent } from 'react';
import styles from './GoalManagementScreen.module.css';
import {
    createCategory,
    deleteCategory,
    getDailyJournal,
    getOwnCategories,
    updateCategory,
    type CategoryOption,
    type CategoryTotal,
} from '../../api/activities';

type GoalManagementScreenProps = {
    onChanged: () => void;
};

export default function GoalManagementScreen({ onChanged }: GoalManagementScreenProps) {
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [totals, setTotals] = useState<CategoryTotal[]>([]);
    const [name, setName] = useState('');
    const [goal, setGoal] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const today = new Date().toLocaleDateString('en-CA');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [ownCategories, journal] = await Promise.all([getOwnCategories(), getDailyJournal(today)]);
            setCategories(ownCategories);
            setTotals(journal.totals);
        } catch {
            setError('Kategorij ni bilo mogoče naložiti. Poskusi znova.');
        } finally {
            setLoading(false);
        }
    }, [today]);

    useEffect(() => {
        let current = true;
        Promise.all([getOwnCategories(), getDailyJournal(today)]).then(([ownCategories, journal]) => {
            if (current) {
                setCategories(ownCategories);
                setTotals(journal.totals);
            }
        }).catch(() => {
            if (current) setError('Kategorij ni bilo mogoče naložiti. Poskusi znova.');
        }).finally(() => {
            if (current) setLoading(false);
        });
        return () => { current = false; };
    }, [today]);

    const resetForm = () => {
        setName('');
        setGoal('');
        setEditingId(null);
        setError('');
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const dailyGoalMinutes = Number(goal);
        if (!name.trim() || !Number.isInteger(dailyGoalMinutes) || dailyGoalMinutes <= 0) {
            setError('Vnesi ime in pozitiven dnevni cilj v celih minutah.');
            return;
        }
        setSaving(true);
        setError('');
        try {
            const input = { name: name.trim(), dailyGoalMinutes };
            if (editingId) await updateCategory(editingId, input);
            else await createCategory(input);
            resetForm();
            await load();
            onChanged();
        } catch {
            setError('Kategorije ni bilo mogoče shraniti. Preveri podatke in poskusi znova.');
        } finally {
            setSaving(false);
        }
    };

    const beginEdit = (category: CategoryOption) => {
        setEditingId(category.id);
        setName(category.name);
        setGoal(String(category.dailyGoalMinutes ?? ''));
        setError('');
    };

    const deactivate = async (category: CategoryOption) => {
        if (!window.confirm(`Odstranim kategorijo »${category.name}«? Pretekle aktivnosti bodo ohranjene.`)) return;
        setError('');
        try {
            await deleteCategory(category.id);
            if (editingId === category.id) resetForm();
            await load();
            onChanged();
        } catch {
            setError('Kategorije ni bilo mogoče odstraniti. Poskusi znova.');
        }
    };

    const goalFor = (id: string) => totals.find(total => total.categoryId === id);

    return <>
        <header className="head">
            <div><h1>Cilji &amp; kategorije<span>.</span></h1><p>Uredi svoje kategorije in dnevne časovne cilje.</p></div>
            <button className="primary" onClick={resetForm}>＋ Dodaj kategorijo</button>
        </header>
        <form className="panel form" onSubmit={submit} aria-label={editingId ? 'Uredi kategorijo' : 'Dodaj kategorijo'}>
            <h2>{editingId ? 'Uredi kategorijo' : 'Nova kategorija'}</h2>
            <label className="field"><span>IME KATEGORIJE</span><input aria-label="Ime kategorije" maxLength={100} value={name} onChange={event => setName(event.target.value)} disabled={saving} /></label>
            <label className="field"><span>DNEVNI CILJ (MINUTE)</span><input aria-label="Dnevni cilj (minute)" type="number" min="1" step="1" value={goal} onChange={event => setGoal(event.target.value)} disabled={saving} /></label>
            {error && <p role="alert">{error}</p>}
            <div className="row"><button className="primary" disabled={saving}>{saving ? 'Shranjujem …' : 'Shrani kategorijo'}</button>{editingId && <button type="button" className="outline" onClick={resetForm}>Prekliči</button>}</div>
        </form>
        <section className="list" aria-label="Moje kategorije">
            {loading ? <p role="status">Nalagam kategorije …</p> : categories.length === 0 ?
                <div className="panel empty"><h2>Še nimaš kategorij</h2><p>Dodaj prvo kategorijo in določi, čemu želiš nameniti čas.</p></div> :
                categories.map(category => {
                    const total = goalFor(category.id);
                    const completed = total?.minutes ?? 0;
                    const target = category.dailyGoalMinutes ?? 1;
                    const percent = Math.round(completed / target * 100);
                    return <article className={`panel goal ${styles.categoryRow}`} key={category.id}>
                        <span className="cat">✳</span>
                        <b>{category.name}<small>{target} min dnevno</small></b>
                        <div className="progress">{completed} / {target} min · {percent}%<i><i style={{ width: `${Math.min(percent, 100)}%`, background: '#356859' }} /></i></div>
                        <div className={styles.actions}><button className="outline" aria-label={`Uredi ${category.name}`} onClick={() => beginEdit(category)}>Uredi</button><button className="danger" aria-label={`Odstrani ${category.name}`} onClick={() => void deactivate(category)}>Odstrani</button></div>
                    </article>;
                })}
        </section>
    </>;
}
