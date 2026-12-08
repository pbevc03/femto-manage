import type { Category } from '../../types';
import TextButton from '../ui/buttons/TextButton';

type DailyBalanceProps = {
    categories: Category[];
    onViewGoals: () => void;
};

export default function DailyBalance({ categories, onViewGoals }: DailyBalanceProps) {
    const average = categories.length
        ? Math.round(categories.reduce((sum, category) => sum + category.completedMinutes / category.goalMinutes, 0) / categories.length * 100)
        : 0;

    return (
        <section className="panel">
            <div className="row">
                <div>
                    <label className="eyebrow">TVOJ DANAŠNJI RITEM</label>
                    <h2>Ravnovesje dneva</h2>
                </div>
                <TextButton onClick={onViewGoals}>Vsi cilji ↗</TextButton>
            </div>
            {categories.length ? <Radar categories={categories} /> : <p className="empty">Dodaj kategorijo z dnevnim ciljem za prikaz napredka.</p>}
            <div className="caption">● Današnji napredek <span>{average}% povprečno</span></div>
        </section>
    );
}

function Radar({ categories }: { categories: Category[] }) {
    const angleAt = (index: number) => -Math.PI / 2 + index * 2 * Math.PI / categories.length;
    const points = (scale: number) => categories.map((_, index) => {
        const angle = angleAt(index);
        return `${150 + Math.cos(angle) * 98 * scale},${125 + Math.sin(angle) * 98 * scale}`;
    }).join(' ');
    const progressPoints = categories.map((category, index) => {
        const angle = angleAt(index);
        const radius = 98 * Math.min(category.completedMinutes / category.goalMinutes, 1);
        return `${150 + Math.cos(angle) * radius},${125 + Math.sin(angle) * radius}`;
    }).join(' ');

    return (
        <svg viewBox="0 0 300 260" role="img" aria-label="Današnji napredek po kategorijah">
            <g fill="none" stroke="#e7e5dd">
                {[.33, .66, 1].map(scale => <polygon key={scale} points={points(scale)} />)}
                {categories.map(category => {
                    const angle = angleAt(categories.indexOf(category));
                    return <line key={category.categoryId} x1="150" y1="125" x2={150 + Math.cos(angle) * 98} y2={125 + Math.sin(angle) * 98} />;
                })}
            </g>
            {categories.length > 2 ? <polygon points={progressPoints} fill="#c7775c44" stroke="#bb694c" strokeWidth="2" /> : categories.map((category, index) => {
                const angle = angleAt(index);
                const radius = 98 * Math.min(category.completedMinutes / category.goalMinutes, 1);
                return <circle key={category.categoryId} cx={150 + Math.cos(angle) * radius} cy={125 + Math.sin(angle) * radius} r="5" fill="#bb694c" />;
            })}
            {categories.map((category, index) => {
                const angle = angleAt(index);
                return <text key={category.categoryId} x={150 + Math.cos(angle) * 120} y={125 + Math.sin(angle) * 120} textAnchor="middle">{category.name}</text>;
            })}
        </svg>
    );
}
