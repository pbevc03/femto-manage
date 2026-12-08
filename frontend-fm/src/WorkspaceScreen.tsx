import SettingsScreen from './components/settings/SettingsScreen';
import PlacesScreen from './components/places/PlacesScreen';
import { useCallback, useEffect, useState } from 'react';
import ActivityEditScreen from './components/activity/ActivityEditScreen';
import ActivityEntryScreen from './components/activity/ActivityEntryScreen';
import { getActivities, getCategories, getDailyJournal, getPlaces, type ActivityDetails, type CategoryOption, type CategoryTotal, type PlaceOption } from './api/activities';
import { MapPin, CalendarDays, House, ChartNoAxesColumnIncreasing, Settings, LocateFixed } from 'lucide-react';
import HomeGreeting from './components/home/HomeGreeting';
import DailyBalance from './components/home/DailyBalance';
import ActivityOverview from './components/home/ActivityOverview';
import type { Activity as Event } from './types';
import type { User } from './api/auth';
import PlaceRecognitionPanel from './components/place-recognition/PlaceRecognitionPanel';
import { usePlaceRecognition } from './components/place-recognition/usePlaceRecognition';
import CalendarScreen from './components/calendar/CalendarScreen';
import GoalManagementScreen from './components/goals/GoalManagementScreen';
import MentorAssignmentScreen from './components/admin/MentorAssignmentScreen';

type Screen = 'home' | 'goals' | 'calendar' | 'locations' | 'settings' | 'admin' | 'event' | 'locationForm' | 'editActivity';
export default function WorkspaceScreen({ user, onLogout }: { user: User; onLogout: () => void }) { const [theme, setTheme] = useState<'light' | 'dark'>(() => localStorage.getItem('femto-theme') === 'dark' ? 'dark' : 'light'), [screen, S] = useState<Screen>('home'), [events, E] = useState<Event[]>([]), [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]), [placeOptions, setPlaceOptions] = useState<PlaceOption[]>([]), [locations, L] = useState(['Domača pisarna', 'Mestni park', 'Kavarna Rožmarin']), [modal, M] = useState<Event | null>(null), [name, N] = useState(''), [dailyTotals, setDailyTotals] = useState<CategoryTotal[]>([]), [toast, T] = useState(''); const notify = (s: string) => { T(s); setTimeout(() => T(''), 2000); }; const nav: [
    Screen,
    React.ReactNode,
    string
][] = [
    ['locations', <MapPin />, 'Lokacije'],
    ['calendar', <CalendarDays />, 'Koledar'],
    ['home', <House />, 'Domov'],
    ['goals', <ChartNoAxesColumnIncreasing />, 'Cilji'],
    ['settings', <Settings />, 'Nastavitve']
];
    const [editingActivity, setEditingActivity] = useState<ActivityDetails | null>(null);
    const recognition = usePlaceRecognition();
    const [calendarRefresh, setCalendarRefresh] = useState(0);
    const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    });
    const loadJournal = useCallback(() => {
        const date = new Date().toLocaleDateString('en-CA');
        void Promise.all([getCategories(), getPlaces(), getActivities(date), getDailyJournal(date)]).then(([categories, places, activities, journal]) => {
            setCategoryOptions(categories);
            setPlaceOptions(places);
            setDailyTotals(journal.totals);
            E(activities.map(activity => ({ title: activity.title,
                start: new Date(activity.startAt).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' }),
                end: new Date(activity.endAt).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' }),
                category: categories.find(category => category.id === activity.categoryId)?.name ?? '',
                place: places.find(place => place.id === activity.placeId)?.name ?? '',
                description: activity.description ?? '' })));
        }).catch(() => T('Dnevnika ni bilo mogoče naložiti.'));
    }, []);
    useEffect(() => { loadJournal(); }, [loadJournal]);
    const start = () => { S('event'); M(null); };
    const field = (label: string, value: string, change: (s: string) => void, type = 'text') =>
        <label className="field">
            <span>{label}</span>
            <input type={type} value={value} onChange={e => change(e.target.value)}/>
        </label>;
    return <div className="app" data-theme={theme}>
        {<>
                <main className="content">{screen === 'home' && <>
                    <HomeGreeting name={user.email.split('@')[0]} date={new Date().toLocaleDateString("sl-SI", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} onViewDay={() => S('calendar')} />
                    <div className="home-cards"><div className="grid">
                        <DailyBalance categories={dailyTotals.filter(total => total.dailyGoalMinutes !== null).map(total => ({ categoryId: total.categoryId, name: total.name, goalMinutes: total.dailyGoalMinutes ?? 1, completedMinutes: total.minutes }))} onViewGoals={() => S('goals')} />
                        <ActivityOverview activities={events} date={new Date().toLocaleDateString("sl-SI")} onViewTimeline={() => S('calendar')} />
                    </div>
                    <PlaceRecognitionPanel recognition={recognition} /></div>
                    <p className="quote">✳&#x3000;“Več namena v času, ki ga imaš.”</p></>}
                    {screen === 'goals' && <GoalManagementScreen onChanged={loadJournal} />}{screen === 'calendar' && <CalendarScreen date={selectedCalendarDate} onDateChange={setSelectedCalendarDate} onAddActivity={start} onEditActivity={activity => { setEditingActivity(activity); S('editActivity'); }} refreshKey={calendarRefresh} />}{screen === 'locations' && <PlacesScreen onChanged={loadJournal} />}{screen === 'settings' && <SettingsScreen user={user} theme={theme} onThemeChange={value => { setTheme(value); localStorage.setItem('femto-theme', value); }} onAdmin={() => S('admin')} onLogout={onLogout} />}{screen === 'admin' && user.role === 'ADMIN' && <MentorAssignmentScreen />}{screen === 'editActivity' && editingActivity && <ActivityEditScreen activity={editingActivity} categories={categoryOptions} places={placeOptions} recognition={recognition} onSaved={() => { loadJournal(); setCalendarRefresh(current => current + 1); setEditingActivity(null); S('calendar'); notify('Aktivnost posodobljena'); }} onCancel={() => { setEditingActivity(null); S('calendar'); }} />}{screen === 'event' && <><ActivityEntryScreen categories={categoryOptions} places={placeOptions} recognition={recognition} onSaved={() => { loadJournal(); setCalendarRefresh(current => current + 1); S('calendar'); notify('Aktivnost shranjena'); }} onCancel={() => S('calendar')} /></>}{screen === 'locationForm' && <><Page title="Nova lokacija" sub="Kraji dajo aktivnostim kontekst."/><form className="panel form" onSubmit={e => { e.preventDefault(); if (!name) {
    notify('Naziv lokacije je obvezen.');
    return;
} L([...locations, name]); S('locations'); }}>{field('NAZIV LOKACIJE', name, v => N(v))}<button type="button" className="location-use" onClick={() => notify('Uporabljena vzor?na lokacija')}><LocateFixed size={18}/> Uporabi trenutno lokacijo <small>Prihrani ro?ni vnos naslova</small></button>{field('NASLOV (NEOBVEZNO)', '', () => { })}<div className="twocol">{field('ZEM. ŠIRINA', '46.0569', () => { })}{field('ZEM. DOLŽINA', '14.5058', () => { })}</div>{field('RADIJ (METRI)', '100', () => { }, 'number')}<button type="button" className="outline" onClick={() => notify('Uporabljena vzorčna lokacija')}>⌖ Uporabi trenutno lokacijo</button><button className="primary">Shrani lokacijo</button></form></>}</main><nav>{nav.map(([key, icon, label]) => <button className={screen === key ? 'active' : ''} onClick={() => S(key)} key={key}>{icon}<small>{label}</small></button>)}</nav></>}{modal && <div className="shade" onClick={() => M(null)}><div className="panel modal" onClick={e => e.stopPropagation()}><div className="row"><label className="eyebrow">PODROBNOST</label><button onClick={() => M(null)}>×</button></div>{modal.title === 'place' ? <><h2>{modal.place}</h2><p>⌖&#x3000;Maribor · 46.0569° N · radij 100 m</p><div className="row"><button className="outline" onClick={() => { N(modal.place); M(null); S('locationForm'); }}>Uredi</button><button className="danger" onClick={() => { L(locations.filter(x => x !== modal.place)); M(null); }}>Odstrani</button></div></> : <><h2>{modal.title}</h2><p>{modal.start}—{modal.end} · {modal.place} · {modal.category}</p><p>{modal.description}</p><div className="row"><button className="outline" onClick={() => { M(null); S('calendar'); }}>Odpri časovnico</button><button className="danger" onClick={() => { M(null); notify('Brisanje aktivnosti še ni na voljo.'); }}>Odstrani</button></div></>}</div></div>}{toast && <div className="toast">{toast}</div>}</div>; }
function Page({ title, sub, action, showEyebrow = true }: {
    showEyebrow?: boolean;
    title: string;
    sub: string;
    action?: React.ReactNode;
}) { return <div className="head"><div>{showEyebrow && <label className="eyebrow">FEMTO · TVOJ PROSTOR</label>}<h1>{title}<span>.</span></h1><p>{sub}</p></div>{action}</div>; }
