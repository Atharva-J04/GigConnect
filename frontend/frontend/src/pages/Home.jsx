import { Link } from 'react-router-dom';

function Home() {
    return <main>
        <section className="hero-section">
            <div className="hero-copy">
                <span className="eyebrow">LOCAL SERVICES. REAL PEOPLE.</span>
                <h1>Good work starts with the <em>right people.</em></h1>
                <p>Find trusted local professionals for the jobs that matter. Discover skilled workers, compare profiles and book with confidence.</p>
                <div className="hero-actions"><Link to="/browse-workers"><button>Explore professionals ↗</button></Link><Link to="/register"><button className="button-secondary">Join as a worker</button></Link></div>
                <p className="muted" style={{fontSize:'.85rem',marginTop:22}}>A simpler way to get everyday work done.</p>
            </div>
            <div className="hero-art"><span className="eyebrow">THE LOCAL WORKPLACE</span><div className="art-mark">GC.</div><div className="art-note"><strong style={{color:'var(--text)'}}>Skilled hands. Trusted service.</strong><br/>One place to find the help you need.</div></div>
        </section>
        <section className="section-block"><span className="eyebrow">WHAT YOU NEED, WHEN YOU NEED IT</span><h2 style={{margin:'12px 0 24px'}}>Services made simple.</h2><div className="service-grid">
            {[['01','Electrician','Find skilled electricians for repairs and installations.'],['02','Plumber','Get help with leaks, fittings and maintenance.'],['03','Carpenter','Connect with experienced carpenters.'],['04','Painter','Find professionals for your next refresh.']].map(([n,title,desc])=><article className="service-card" key={title}><span className="eyebrow">{n} / SERVICE</span><h3 style={{marginTop:18}}>{title}</h3><p>{desc}</p></article>)}
        </div></section>
        <section className="section-block"><div className="panel" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:24,flexWrap:'wrap'}}><div><span className="eyebrow">GET STARTED</span><h2 style={{margin:'10px 0'}}>The right help is closer than you think.</h2><p style={{margin:0}}>Browse local talent or create an account to offer your skills.</p></div><Link to="/browse-workers"><button>Find a professional ↗</button></Link></div></section>
    </main>;
}
export default Home;
