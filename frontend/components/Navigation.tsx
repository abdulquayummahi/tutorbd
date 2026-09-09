import Link from "next/link";

type NavigationProps = {
    title: string;
};

export default function Navigation({ title }: NavigationProps) {
    return (
        <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', marginBottom: '2rem' }}>
            <h1>{title}</h1>
            <ul style={{ display: 'flex', gap: '1rem', listStyle: 'none', padding: 0 }}>
                <li><Link href="/public">Home</Link></li>
                <li><Link href="/login">Login</Link></li>
                <li><Link href="/register">Register</Link></li>
                <li><Link href="/tutor/TUTOR-12345">Sample Tutor Profile</Link></li>
            </ul>
        </nav>
    );
}