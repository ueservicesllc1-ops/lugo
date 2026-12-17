import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { Search, ShoppingCart, Play, X, ArrowLeft, Music2, Music, Layers, Disc, Globe, LogOut, Flame, Check, Clock, Sparkles, Smartphone } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import Footer from '../components/Footer';
import { HorizontalMixer } from '../components/HorizontalMixer';
import Navbar from '../components/Navbar';

const SongCard = ({ song, onPreview, onBuy, navigate }) => {
    const [realSellerName, setRealSellerName] = useState(song.sellerName || 'Vendedor Lugo');

    const getProxyUrl = (url) => {
        if (!url) return '';
        const cleanUrl = String(url).split(',')[0].trim();
        if (cleanUrl.startsWith('/') || cleanUrl.includes('localhost')) return cleanUrl;

        const baseProxy = window.location.origin;
        return `${baseProxy}/api/download?url=${encodeURIComponent(cleanUrl)}`;
    };

    useEffect(() => {
        let isMounted = true;
        if (!song || !song.userId) {
            const name = song?.sellerName || song?.artist || 'Vendedor Lugo';
            Promise.resolve().then(() => {
                if (isMounted) setRealSellerName(prev => prev !== name ? name : prev);
            });
            return;
        }

        if (!song.sellerName || song.sellerName === 'Vendedor Lugo') {
            const fetchName = async () => {
                try {
                    const userSnap = await getDoc(doc(db, 'users', song.userId));
                    if (isMounted && userSnap.exists()) {
                        const userData = userSnap.data();
                        const fullName = userData.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : userData.displayName;
                        if (isMounted && fullName) {
                            Promise.resolve().then(() => {
                                setRealSellerName(fullName);
                            });
                        }
                    }
                } catch (_e) {
                    console.error("Error fetching seller name:", _e);
                }
            };
            fetchName();
        } else {
            const name = song.sellerName;
            Promise.resolve().then(() => {
                if (isMounted) setRealSellerName(prev => prev !== name ? name : prev);
            });
        }
        return () => { isMounted = false; };
    }, [song]);

    const previewUrl = song.tracks?.find(t => t.name === '__PreviewMix')?.previewUrl || 
                      song.tracks?.find(t => t.name === '__PreviewMix')?.url ||
                      song.tracks?.[0]?.previewUrl ||
                      song.audioUrl;

    return (
        <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', overflow: 'hidden', transition: 'transform 0.2s', cursor: 'pointer', height: '100%', position: 'relative' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{ height: '140px', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }} className="group">
                {song.coverUrl ? (
                    <img src={getProxyUrl(song.coverUrl)} alt={song.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'filter 0.3s' }} className="song-cover" />
                ) : (
                    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
                        <img src="/generic_cover.png" alt="Generic Cover" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)' }}>
                            <Music2 size={32} color="white" style={{ opacity: 0.5 }} />
                        </div>
                    </div>
                )}
                
                {/* Play Button Overlay */}
                {previewUrl && (
                    <div 
                        onClick={(e) => { e.stopPropagation(); onPreview(); }}
                        style={{ 
                            position: 'absolute', 
                            inset: 0, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            transition: 'all 0.3s',
                            opacity: 0
                        }} 
                        className="play-overlay"
                    >
                        <div style={{ 
                            width: '44px', 
                            height: '44px', 
                            borderRadius: '50%', 
                            background: '#00A3FF', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            color: '#000',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                        }}>
                            <Play size={20} fill="currentColor" style={{ marginLeft: '3px' }} />
                        </div>
                    </div>
                )}

                <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(0,0,0,0.7)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.6rem', fontWeight: '800', backdropFilter: 'blur(4px)', zIndex: 5 }}>{song.tempo ? `${song.tempo} BPM` : 'BPM variable'}</div>
            </div>
            
            <style>{`
                .group:hover .song-cover { filter: brightness(0.4); }
                .group:hover .play-overlay { opacity: 1 !important; background: rgba(0,0,0,0.3) !important; }
            `}</style>

            <div style={{ padding: '12px' }}>
                <h3 style={{ margin: '0 0 2px 0', fontSize: '0.9rem', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.name}</h3>
                <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.artist}</div>
                <div
                    onClick={(e) => { e.stopPropagation(); navigate(`/seller/${song.userId}`); }}
                    style={{ color: '#00A3FF', fontSize: '0.7rem', marginBottom: '10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 'bold' }}
                >
                    {realSellerName}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '900', color: '#fff' }}>${song.price || '580'} <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700' }}>MXN</span></div>
                    <button
                        onClick={(e) => { e.stopPropagation(); onBuy(); }}
                        style={{ background: '#00A3FF', border: 'none', color: '#fff', padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
                    >
                        Agregar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function Store() {
    const navigate = useNavigate();
    const { t, language, toggleLanguage } = useTranslation();
    const location = useLocation();
    const [storeSongs, setStoreSongs] = useState([]);
    
    const [activeCategory, setActiveCategory] = useState('multitrack');
    
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const type = params.get('type');
        if (type) setActiveCategory(type);
    }, [location.search]);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [currentUser, setCurrentUser] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const [cart, setCart] = useState([]);
    const [toast, setToast] = useState(null); 
    
    const [showOptionsModal, setShowOptionsModal] = useState(false);
    const [selectedSongForOptions, setSelectedSongForOptions] = useState(null);
    const [pricing, setPricing] = useState({ wavPrice: 580.00, stemsPrice: 300.00, mp3Price: 180.00, wavTrackPrice: 180.00 });
    const previewEngineRef = React.useRef(null);
    const [previewSong, setPreviewSong] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewTracks, setPreviewTracks] = useState([]);
    const [previewProgress, setPreviewProgress] = useState(0);
    const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
    const [selectedMixOption, setSelectedMixOption] = useState('wav'); // wav | stems | custom | wav_track | mp3
    const getSequencePrice = (song) => {
        const songPrice = parseFloat(song?.price);
        if (Number.isFinite(songPrice) && songPrice > 0) return songPrice;
        return parseFloat(pricing.wavPrice) || 580.0;
    };
    const getOptionPrice = (song, songField, globalValue, fallback) => {
        const songPrice = parseFloat(song?.[songField]);
        if (Number.isFinite(songPrice) && songPrice > 0) return songPrice;
        if (songField === 'priceMp3') {
            const secondary = parseFloat(song?.priceWavTrack);
            if (Number.isFinite(secondary) && secondary > 0) return secondary;
        }
        const globalPrice = parseFloat(globalValue);
        if (Number.isFinite(globalPrice) && globalPrice > 0) return globalPrice;
        return fallback;
    };

    const getProxyUrl = (url) => {
        if (!url) return '';
        const cleanUrl = String(url).split(',')[0].trim();
        if (cleanUrl.startsWith('/') || cleanUrl.includes('localhost')) return cleanUrl;

        const baseProxy = window.location.origin;
        return `${baseProxy}/api/download?url=${encodeURIComponent(cleanUrl)}`;
    };

    const openPreview = async (song) => {
        setPreviewSong(song);
        setPreviewLoading(true);
        setPreviewProgress(20);
        setSelectedMixOption(song.isSingle ? 'single_wav' : 'wav');

        try {
            const { audioEngine } = await import('../AudioEngine');
            await audioEngine.init();
            await audioEngine.stop();
            await audioEngine.clear();
            previewEngineRef.current = audioEngine;

            const validTracks = song.tracks?.filter(t => t.name !== '__PreviewMix') || [];
            const isUsingPreviewMixOnly = validTracks.length === 0;
            const useClips = isUsingPreviewMixOnly || validTracks.some(t => t.previewUrl && t.previewUrl !== t.url);
            
            const rawTracks = (validTracks.length > 0)
                ? validTracks.map(t => ({ id: t.id || Math.random().toString(), name: t.name || 'UNNAMED', url: (useClips ? t.previewUrl : t.url) || t.url }))
                : (song.tracks?.some(t => t.name === '__PreviewMix')
                    ? song.tracks?.filter(t => t.name === '__PreviewMix').map(t => ({ id: 'preview', name: 'DEMO CLIP', url: t.url || t.previewUrl }))
                    : (song.audioUrl ? [{ id: 'single', name: 'PISTA FULL', url: song.audioUrl }] : [])
                );

            const tracksToLoad = rawTracks.map(t => ({ ...t, proxyUrl: getProxyUrl(t.url) }));
            setPreviewTracks(tracksToLoad.map(t => ({ id: t.id, name: t.name, muted: false, solo: false, volume: 0.8, pan: 0, selected: true })));

            const batch = [];
            for (const t of tracksToLoad) {
                try {
                    const res = await fetch(t.proxyUrl);
                    if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
                    const blob = await res.blob();
                    batch.push({ id: t.id, name: t.name, sourceData: blob });
                } catch (e) { console.warn(`Failed track ${t.name}`, e); }
            }

            if (batch.length === 0) throw new Error("No tracks loaded");
            await audioEngine.addTracksBatch(batch);
            
            const startPos = useClips ? 0 : 20;
            await audioEngine.seek(startPos);
            await audioEngine.play();
            setIsPreviewPlaying(true);
            setPreviewLoading(false);

            audioEngine.onProgress = (p) => {
                const displayTime = useClips ? (20 + p) : p;
                setPreviewProgress(displayTime);

                const stopTime = useClips ? 80 : 80; // 60s limit from start at 20s
                if (displayTime >= stopTime) {
                    audioEngine.pause();
                    audioEngine.seek(useClips ? 0 : 20);
                    setPreviewProgress(20);
                    setIsPreviewPlaying(false);
                }
            };
        } catch (err) {
            console.error("Preview error:", err);
            setPreviewLoading(false);
        }
    };

    const closePreview = () => {
        if (previewEngineRef.current) {
            previewEngineRef.current.stop();
            previewEngineRef.current.clear();
        }
        setPreviewSong(null);
        setIsPreviewPlaying(false);
    };

    const togglePreviewPlayback = async () => {
        const engine = previewEngineRef.current;
        if (!engine) return;
        if (isPreviewPlaying) {
            await engine.pause();
            setIsPreviewPlaying(false);
        } else {
            await engine.play();
            setIsPreviewPlaying(true);
        }
    };

    const handleVolumeChange = (id, vol) => {
        setPreviewTracks(prev => prev.map(t => t.id === id ? { ...t, volume: vol } : t));
        previewEngineRef.current?.setTrackVolume(id, vol);
    };

    const handleMuteToggle = (id) => {
        setPreviewTracks(prev => prev.map(t => {
            if (t.id === id) {
                const next = !t.muted;
                previewEngineRef.current?.setTrackMute(id, next);
                return { ...t, muted: next };
            }
            return t;
        }));
    };

    const handleSoloToggle = (id) => {
        setPreviewTracks(prev => prev.map(t => {
            if (t.id === id) {
                const next = !t.solo;
                previewEngineRef.current?.setTrackSolo(id, next);
                return { ...t, solo: next };
            }
            return t;
        }));
    };

    const handlePanChange = (id, pan) => {
        setPreviewTracks(prev => prev.map(t => t.id === id ? { ...t, pan } : t));
        previewEngineRef.current?.setTrackPan(id, pan);
    };

    const handleTrackSelectToggle = (id) => {
        setPreviewTracks(prev => prev.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
    };

    useEffect(() => {
        const savedCart = localStorage.getItem('lugo_cart');
        if (savedCart) {
            try { setCart(JSON.parse(savedCart)); } catch { setCart([]); }
        }
    }, []);

    const addToCart = (song, variant = null) => {
        setCart(prev => {
            const variantId = variant?.id 
                ? `${song.id}_${variant.id}` 
                : `${song.id}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
            
            const itemToAdd = {
                cartId: variantId,
                id: song.id,
                name: song.name,
                artist: song.artist,
                coverUrl: song.coverUrl,
                price: variant ? variant.price : (song.price || 580),
                variantName: variant ? variant.name : (song.isMultitrack ? 'Multitrack (Secuencia)' : 'Pista Instrumental'),
                format: variant ? variant.format : (song.isMultitrack ? 'WAV/ZIP' : 'MP3'),
                meta: variant?.meta || null
            };

            const newCart = [...prev, itemToAdd];
            localStorage.setItem('lugo_cart', JSON.stringify(newCart));
            window.dispatchEvent(new Event('lugo:cart-updated'));
            return newCart;
        });

        const msg = variant 
            ? `¡${song.name} (${variant.name}) añadida!` 
            : `¡${song.name} añadida con éxito!`;

        setToast({ 
            message: msg, 
            song,
            type: 'success' 
        });
        setTimeout(() => setToast(null), 6000);
        setShowOptionsModal(false);
    };

    const handleBuyClick = (song) => {
        if (song.isMultitrack) {
            setSelectedSongForOptions(song);
            setShowOptionsModal(true);
        } else {
            addToCart(song);
        }
    };

    useEffect(() => {
        const unsubAuth = auth.onAuthStateChanged((user) => {
            setCurrentUser(user);
        });

        getDoc(doc(db, 'settings', 'multitrack_pricing')).then(snap => {
            if (snap.exists()) setPricing(snap.data());
        });

        const q = query(
            collection(db, 'songs'), 
            where('forSale', '==', true)
        );
        
        const unsubSongs = onSnapshot(q, (snap) => {
            const songsList = [];
            snap.forEach(doc => {
                const data = doc.data();
                const isMT = data.isMultitrack === true || (Array.isArray(data.tracks) && data.tracks.length > 0);
                const isSingle = !isMT; 

                if (data.status === 'active' || data.status === 'pending_review' || data.status === 'pending') {
                    songsList.push({ 
                        id: doc.id, 
                        ...data, 
                        isMultitrack: isMT, 
                        isSingle: isSingle 
                    });
                }
            });
            
            const sorted = songsList.sort((a, b) => {
                const timeA = a.createdAt?.toMillis() || 0;
                const timeB = b.createdAt?.toMillis() || 0;
                return timeB - timeA;
            });
            setStoreSongs(sorted);
        });

        return () => { 
            unsubAuth(); 
            unsubSongs();
            import('../AudioEngine').then(({ audioEngine }) => {
                if (audioEngine.onProgress) audioEngine.onProgress = null;
            }).catch(() => {});
        };
    }, []);

    return (
        <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', color: 'white', fontFamily: '"Outfit", sans-serif' }}>

            {toast && (
                <div key="toast-notification" style={{
                    position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)',
                    background: '#1e293b', border: `1px solid ${toast.type === 'error' ? '#ef4444' : '#00A3FF'}`, color: 'white',
                    padding: '16px 28px', borderRadius: '24px', zIndex: 5000,
                    boxShadow: '0 20px 50px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: '20px',
                    animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: toast.type === 'error' ? '#ef4444' : 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {toast.type === 'error' ? <X size={20} color="white" /> : <ShoppingCart size={20} color="#00A3FF" />}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontWeight: '800', fontSize: '1rem', color: '#f8fafc' }}>{toast.message}</span>
                        {toast.type === 'success' && (
                            <div style={{ display: 'flex', gap: '15px', marginTop: '4px' }}>
                                <button 
                                    onClick={() => navigate('/checkout')} 
                                    style={{ background: '#00A3FF', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '30px', fontSize: '0.75rem', fontWeight: '900', cursor: 'pointer', transition: 'all 0.2s' }}
                                >
                                    VER MI CARRITO
                                </button>
                                <button 
                                    onClick={() => setToast(null)} 
                                    style={{ background: 'transparent', color: '#94a3b8', border: 'none', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer', padding: 0 }}
                                >
                                    SEGUIR COMPRANDO
                                </button>
                            </div>
                        )}
                    </div>

                    <button onClick={() => setToast(null)} style={{ background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', marginLeft: '10px' }}>
                        <X size={18} />
                    </button>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { transform: translate(-50%, 50px); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
            `}</style>

            <Navbar cartCount={cart.length} />

            <header style={{ padding: window.innerWidth < 768 ? '110px 20px 30px' : '140px 40px 30px', textAlign: 'center', background: 'radial-gradient(circle at center, rgba(139,92,246,0.1), transparent)' }}>
                <h1 style={{ fontSize: window.innerWidth < 768 ? '2.2rem' : '3.5rem', fontWeight: '900', marginBottom: '10px', lineHeight: 1.1 }}>
                    Tienda de Secuencias
                </h1>
            </header>

            <style>{`
                .store-grid {
                    display: grid;
                    grid-template-columns: repeat(6, 1fr);
                    gap: 15px;
                    padding: 20px 0;
                }
                @media (max-width: 1400px) {
                    .store-grid { grid-template-columns: repeat(5, 1fr); }
                }
                @media (max-width: 1100px) {
                    .store-grid { grid-template-columns: repeat(4, 1fr); }
                }
                @media (max-width: 900px) {
                    .store-grid { grid-template-columns: repeat(3, 1fr); }
                }
                @media (max-width: 650px) {
                    .store-grid { grid-template-columns: repeat(2, 1fr); }
                }
                @media (max-width: 450px) {
                    .store-grid { grid-template-columns: repeat(1, 1fr); }
                }
                .hide-mobile {
                    @media (max-width: 768px) {
                        display: none !important;
                    }
                }
            `}</style>

            <div style={{ maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
                <div style={{ padding: '40px' }}>
                    
                    {/* Toolbar with Search */}
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '30px' }}>
                        <div style={{ position: 'relative', width: '300px' }}>
                            <input
                                type="text"
                                placeholder="Buscar secuencias..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ 
                                    background: 'rgba(255,255,255,0.05)', 
                                    border: '1px solid rgba(255,255,255,0.1)', 
                                    color: 'white', 
                                    padding: '10px 16px 10px 42px', 
                                    borderRadius: '30px', 
                                    width: '100%', 
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={e => e.currentTarget.style.borderColor = '#00A3FF'}
                                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                            />
                            <Search size={18} style={{ position: 'absolute', top: '12px', left: '16px', color: '#64748b' }} />
                        </div>
                    </div>

                    <h2 style={{ fontSize: '1.8rem', fontWeight: '900', marginBottom: '30px' }}>{searchQuery ? 'Resultados de Búsqueda' : 'Catálogo de Secuencias'}</h2>
                    
                    <div className="store-grid">
                        {storeSongs
                            .filter(s => s.isMultitrack)
                            .filter(s => 
                                (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                                (s.artist || '').toLowerCase().includes(searchQuery.toLowerCase())
                            )
                            .map(song => (
                                <SongCard 
                                    key={song.id} 
                                    song={song} 
                                    onPreview={() => openPreview(song)}
                                    onBuy={() => handleBuyClick(song)} 
                                    navigate={navigate} 
                                />
                            ))}
                    </div>

                    {storeSongs.filter(s => s.isMultitrack).length === 0 && (
                        <div style={{ textAlign: 'center', padding: '100px 0', color: '#64748b' }}>
                            <Music2 size={48} style={{ margin: '0 auto 20px', opacity: 0.2 }} />
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#94a3b8' }}>No hay resultados aquí</h3>
                            <p>Prueba con otra categoría o busca otro nombre.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* PREVIEW MODAL (Multitrack Mixer) */}
            {previewSong && (
                <div key="preview-modal" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px' }}>
                    <div style={{ background: '#020617', width: '100%', maxWidth: '1300px', maxHeight: '95vh', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.8)', color: 'white', display: 'flex', flexDirection: 'column' }}>

                        <div style={{ padding: '14px 25px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(139,92,246,0.3)' }}>
                                    <img src={getProxyUrl(previewSong.coverUrl)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '900', color: '#00A3FF' }}>{previewSong.name}</h3>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '700', letterSpacing: '0.5px' }}>PREVIEW</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={closePreview} style={{ background: '#1e293b', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}><X size={16} /></button>
                        </div>

                        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
                            {/* COLUMNA IZQUIERDA: MEZCLADOR */}
                            <div style={{ flex: 1, padding: '25px', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                                {previewLoading ? (
                                    <div style={{ textAlign: 'center', padding: '50px 0' }}>
                                        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(139,92,246,0.1)', borderTopColor: '#00A3FF', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }}></div>
                                        <p style={{ color: '#00A3FF', fontSize: '0.9rem', fontWeight: '900', letterSpacing: '1px' }}>INICIALIZANDO MOTOR...</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                                        {/* Sticky Playback Controls */}
                                        <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', padding: '15px 20px', border: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
                                            <button
                                                onClick={togglePreviewPlayback}
                                                style={{ background: '#00A3FF', border: 'none', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', cursor: 'pointer', boxShadow: '0 0 20px rgba(0,163,255,0.3)', transition: 'transform 0.2s' }}
                                            >
                                                {isPreviewPlaying ? <X size={24} color="black" /> : <Play size={24} fill="black" color="black" style={{ marginLeft: '3px' }} />}
                                            </button>

                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                    <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: '900', letterSpacing: '0.5px' }}>PLAYBACK (20s-80s)</span>
                                                    <span style={{ color: '#00A3FF', fontSize: '1rem', fontWeight: '900', fontFamily: 'monospace' }}>{previewProgress.toFixed(1)}s</span>
                                                </div>
                                                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                                                    <div style={{ height: '100%', width: `${Math.max(0, Math.min(100, ((previewProgress - 20) / 60) * 100))}%`, background: '#00A3FF', boxShadow: '0 0 10px #00A3FF', transition: 'width 0.1s linear' }}></div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Scrollable Tracks */}
                                        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
                                            <HorizontalMixer
                                                tracks={previewTracks}
                                                onVolumeChange={handleVolumeChange}
                                                onMuteToggle={handleMuteToggle}
                                                onSoloToggle={handleSoloToggle}
                                                onPanChange={handlePanChange}
                                                progress={previewProgress}
                                                selectable={selectedMixOption === 'custom'}
                                                onSelectToggle={handleTrackSelectToggle}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* COLUMNA DERECHA: OPCIONES DE DESCARGA/COMPRA */}
                            <div style={{ width: '400px', padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px', background: 'rgba(255,255,255,0.01)' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: '900', color: '#64748b', letterSpacing: '2px' }}>OPCIONES DE COMPRA:</div>
                                
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {(previewSong.isSingle ? [
                                        { id: 'single_wav', name: 'Licencia Premium (WAV)', desc: 'Versión WAV de alta fidelidad para uso profesional.', price: previewSong.priceWav || previewSong.price || 0, icon: <Music size={18} /> },
                                        { id: 'single_mp3', name: 'Licencia Básica (MP3)', desc: 'Versión MP3 lista para maquetar o uso personal.', price: previewSong.priceMp3 || 0, icon: <Music size={18} /> }
                                    ] : [
                                        { id: 'wav', name: 'Secuencia (Multitrack)', desc: 'Sesión completa con tracks individuales en formato MP3.', price: getSequencePrice(previewSong), icon: <Layers size={18} /> },
                                        { id: 'custom', name: 'CustomMix (Mezcla MP3)', desc: 'Crea tu propia mezcla personalizada exportada en MP3.', price: getOptionPrice(previewSong, 'priceCustomMix', pricing.stemsPrice, 300.0), icon: <Disc size={18} /> },
                                        { id: 'wav_track', name: 'Pista Instrumental (MP3)', desc: 'Pista de acompañamiento de alta calidad sin voz principal.', price: getOptionPrice(previewSong, 'priceMp3', pricing.mp3Price, 180.0), icon: <Music size={18} /> }
                                    ]).map(opt => (
                                        <div 
                                            key={opt.id}
                                            onClick={() => setSelectedMixOption(opt.id)}
                                            style={{ 
                                                padding: '16px', borderRadius: '15px', border: '1px solid',
                                                borderColor: selectedMixOption === opt.id ? '#00A3FF' : 'rgba(255,255,255,0.08)',
                                                background: selectedMixOption === opt.id ? 'rgba(0,163,255,0.05)' : 'rgba(255,255,255,0.02)',
                                                cursor: 'pointer', transition: 'all 0.2s', position: 'relative'
                                            }}
                                        >
                                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                                <div style={{ color: selectedMixOption === opt.id ? '#00A3FF' : '#64748b' }}>{opt.icon}</div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>{opt.name}</div>
                                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{opt.desc}</div>
                                                </div>
                                                <div style={{ fontWeight: '900', fontSize: '1rem', color: selectedMixOption === opt.id ? 'white' : '#64748b' }}>${opt.price.toFixed(2)} <span style={{ fontSize: '0.65rem', fontWeight: '700' }}>MXN</span></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div style={{ marginTop: 'auto', padding: '20px', background: 'rgba(0,163,255,0.05)', borderRadius: '20px', border: '1px dashed rgba(0,163,255,0.2)' }}>
                                    <button 
                                        onClick={() => {
                                            const opt = (previewSong.isSingle ? [
                                                { id: 'single_wav', name: 'Licencia Premium (WAV)', price: previewSong.priceWav || previewSong.price || 0, format: 'WAV' },
                                                { id: 'single_mp3', name: 'Licencia Básica (MP3)', price: previewSong.priceMp3 || 0, format: 'MP3' }
                                            ] : [
                                                { id: 'wav', name: 'Secuencia (Multitrack)', price: getSequencePrice(previewSong), format: 'MP3/ZIP' },
                                                { id: 'custom', name: 'CustomMix (Mezcla MP3)', price: getOptionPrice(previewSong, 'priceCustomMix', pricing.stemsPrice, 300.0), format: 'Custom MP3' },
                                                { id: 'wav_track', name: 'Pista Instrumental (MP3)', price: getOptionPrice(previewSong, 'priceMp3', pricing.mp3Price, 180.0), format: 'MP3' }
                                            ]).find(o => o.id === selectedMixOption);
                                            
                                            const meta = selectedMixOption === 'custom' 
                                                ? { 
                                                    selectedTracks: previewTracks.filter(t => t.selected).map(t => t.name),
                                                    trackSettings: previewTracks.reduce((acc, t) => {
                                                        acc[t.name] = { volume: t.volume ?? 1, pan: t.pan ?? 0, muted: !!t.muted };
                                                        return acc;
                                                    }, {})
                                                }
                                                : null;
                                            
                                            addToCart(previewSong, { ...opt, meta });
                                            closePreview();
                                        }}
                                        style={{ width: '100%', padding: '15px', borderRadius: '12px', background: '#00A3FF', border: 'none', color: 'black', fontWeight: '900', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                                    >
                                        <ShoppingCart size={18} /> AGREGAR AL CARRITO
                                    </button>
                                    <p style={{ margin: '12px 0 0', fontSize: '0.65rem', textAlign: 'center', color: '#445a7c' }}>Licencia de uso perpetuo incluida para directos.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE OPCIONES DE COMPRA (Estilo Secuencias.com) */}
            {showOptionsModal && selectedSongForOptions && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 4000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ background: '#111827', width: '100%', maxWidth: '550px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                        <div style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <img src={getProxyUrl(selectedSongForOptions.coverUrl)} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>{selectedSongForOptions.name}</h3>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>{selectedSongForOptions.artist}</p>
                                </div>
                            </div>
                            <button onClick={() => setShowOptionsModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
                        </div>

                        <div style={{ padding: '25px' }}>
                            <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '20px', fontWeight: '600', letterSpacing: '0.5px' }}>SELECCIONA EL TIPO PRODUCTO:</p>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {((selectedSongForOptions.isSingle) ? [
                                    { id: 'single_wav', name: 'Licencia Premium (WAV)', desc: 'Versión WAV de alta fidelidad para uso profesional.', price: selectedSongForOptions.priceWav || selectedSongForOptions.price || 0, format: 'WAV', icon: <Music size={18} /> },
                                    { id: 'single_mp3', name: 'Licencia Básica (MP3)', desc: 'Versión MP3 lista para maquetar o uso personal.', price: selectedSongForOptions.priceMp3 || 0, format: 'MP3', icon: <Music size={18} /> }
                                ] : [
                                    { id: 'wav', name: 'Secuencia (Multitrack)', desc: 'Archivos de audio individuales para Lugo Stage o DAW.', price: getSequencePrice(selectedSongForOptions), format: 'MULTITRACK', icon: <Layers size={18} /> },
                                    { id: 'stems', name: 'CustomMix (Stems)', desc: 'Grupos de instrumentos (Drums, Bass, etc).', price: getOptionPrice(selectedSongForOptions, 'priceCustomMix', pricing.stemsPrice, 300.0), format: 'MP3 Stems', icon: <Music2 size={18} /> },
                                    { id: 'mp3', name: 'Pista Instrumental (MP3)', desc: 'Pista de acompañamiento de alta calidad sin voz principal.', price: getOptionPrice(selectedSongForOptions, 'priceMp3', pricing.mp3Price, 180.0), format: 'MP3 High Quality', icon: <Music size={18} /> }
                                ]).map((option) => (
                                    <div 
                                        key={option.id}
                                        onClick={() => addToCart(selectedSongForOptions, option)}
                                        style={{ 
                                            background: 'rgba(255,255,255,0.03)', 
                                            padding: '18px 20px', 
                                            borderRadius: '16px', 
                                            border: '1px solid rgba(255,255,255,0.08)', 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,163,255,0.08)'; e.currentTarget.style.borderColor = '#00A3FF'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                                    >
                                        <div style={{ display: 'flex', gap: '15px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00A3FF' }}>{option.icon}</div>
                                            <div>
                                                <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>{option.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{option.desc}</div>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'white' }}>${option.price.toFixed(2)}</div>
                                            <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '700' }}>MXN</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ padding: '25px', background: 'rgba(255,255,255,0.02)', textAlign: 'center' }}>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#4b5563' }}>Todas las compras incluyen licencia de uso para presentaciones en vivo.</p>
                        </div>
                    </div>
                </div>
            )}


            {/* SECCIÓN PRECIOS MULTITRACKS PERSONALIZADOS */}
            <section style={{ 
                padding: '80px 20px', 
                background: 'linear-gradient(to bottom, #090d16, #020617)',
                color: 'white',
                fontFamily: '"Outfit", sans-serif',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    
                    {/* Banner Estándar de Producción */}
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(234,179,8,0.06) 0%, rgba(249,115,22,0.06) 100%)',
                        borderLeft: '4px solid #f97316',
                        borderRadius: '16px',
                        padding: '24px 30px',
                        marginBottom: '60px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '15px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f59e0b', fontWeight: '900', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            <Sparkles size={20} fill="#f59e0b" /> Estándar de Producción Profesional
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '5px' }}>
                            <div>
                                <strong style={{ color: '#00A3FF' }}>🎸 Guitarras Reales:</strong> Grabadas en vivo en estudio.
                            </div>
                            <div>
                                <strong style={{ color: '#00A3FF' }}>🥁 Percusión:</strong> Samples de instrumentos reales.
                            </div>
                            <div>
                                <strong style={{ color: '#00A3FF' }}>🎺 Brass & Teclados:</strong> Instrumentos virtuales de gama alta.
                            </div>
                        </div>
                    </div>

                    {/* Planes Principales */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '30px', marginBottom: '60px' }}>
                        
                        {/* Pack Stems Custom */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '24px',
                            padding: '40px 30px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'all 0.3s ease',
                            position: 'relative'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#00A3FF'; e.currentTarget.style.transform = 'translateY(-5px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            <div>
                                <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '800', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Para complementar tu banda</span>
                                <h3 style={{ fontSize: '2rem', fontWeight: '900', marginTop: '5px', marginBottom: '10px' }}>Pack Stems Custom</h3>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '25px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white' }}>$1,800</span>
                                    <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '600' }}>MXN / tema</span>
                                </div>
                                <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '30px' }}>
                                    Ideal si ya tienes músicos en tu alineación y solo necesitas los instrumentos que te faltan en vivo.
                                </p>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {[
                                        'Sección específica (Ej: Solo Brass + Teclados + Percusión).',
                                        'Pistas separadas (Stems) en alta calidad.',
                                        'Click + guía con indicaciones.',
                                        'Ajuste de tono y estructura a tu medida.',
                                        'Mezcla lista para sonar directo en PA.'
                                    ].map((item, idx) => (
                                        <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                            <Check size={16} color="#00A3FF" style={{ marginTop: '3px', flexShrink: 0 }} />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Full Playback Premium */}
                        <div style={{
                            background: 'rgba(0, 163, 255, 0.02)',
                            border: '1px solid #00A3FF',
                            borderRadius: '24px',
                            padding: '40px 30px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'all 0.3s ease',
                            position: 'relative'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,163,255,0.15)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                            <div>
                                <span style={{ color: '#00A3FF', fontSize: '0.8rem', fontWeight: '800', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Producción Completa</span>
                                <h3 style={{ fontSize: '2rem', fontWeight: '900', marginTop: '5px', marginBottom: '10px' }}>Full Playback Premium</h3>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '25px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: '900', color: '#00A3FF' }}>$3,500</span>
                                    <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '600' }}>MXN / tema</span>
                                </div>
                                <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '30px' }}>
                                    La canción reproducida al 100% desde cero. Todos los instrumentos incluidos para un show masivo y potente.
                                </p>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {[
                                        <strong>Todos los elementos de la canción original.</strong>,
                                        'Multitrack completo.',
                                        'Click + guía con indicaciones.',
                                        'Arreglos e instrumentación real y virtual pro.',
                                        'Formato listo para Stage / App de secuencias.'
                                    ].map((item, idx) => (
                                        <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                            <Check size={16} color="#00A3FF" style={{ marginTop: '3px', flexShrink: 0 }} />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                    </div>

                    {/* Paquetes Especiales de Repertorio */}
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '1.5rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '30px', letterSpacing: '1px' }}>
                            <Flame size={24} color="#f97316" fill="#f97316" /> Paquetes Especiales de Repertorio
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', maxWidth: '900px', margin: '0 auto' }}>
                            
                            {/* Paquete 5 Secuencias Stems */}
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid rgba(255, 255, 255, 0.06)',
                                borderRadius: '20px',
                                padding: '30px 20px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <h4 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Paquete 5 Secuencias Stems</h4>
                                <div style={{ fontSize: '2rem', fontWeight: '900', color: '#f97316' }}>$7,500 <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>MXN</span></div>
                                <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Valor: <strong>$1,500 MXN</strong> por canción</div>
                                <div style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.8rem', fontWeight: '800', padding: '6px 12px', borderRadius: '50px', marginTop: '10px' }}>
                                    AHORRAS $1,500 MXN
                                </div>
                            </div>

                            {/* Paquete 5 Full Playbacks */}
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '2px solid #f97316',
                                borderRadius: '20px',
                                padding: '30px 20px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '10px',
                                position: 'relative'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    top: '-12px',
                                    background: '#f97316',
                                    color: 'white',
                                    fontSize: '0.75rem',
                                    fontWeight: '900',
                                    padding: '3px 12px',
                                    borderRadius: '50px',
                                    textTransform: 'uppercase'
                                }}>
                                    Más Popular
                                </div>
                                <h4 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, marginTop: '5px' }}>Paquete 5 Full Playbacks</h4>
                                <div style={{ fontSize: '2rem', fontWeight: '900', color: '#f97316' }}>$15,000 <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>MXN</span></div>
                                <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Valor: <strong>$3,000 MXN</strong> por canción</div>
                                <div style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.8rem', fontWeight: '800', padding: '6px 12px', borderRadius: '50px', marginTop: '10px' }}>
                                    AHORRAS $2,500 MXN
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Proceso */}
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
                        gap: '20px', 
                        background: 'rgba(255,255,255,0.01)', 
                        padding: '30px', 
                        borderRadius: '20px',
                        border: '1px solid rgba(255, 255, 255, 0.03)',
                        marginBottom: '40px'
                    }}>
                        {[
                            { step: '01. DEMO', desc: 'Revisamos tu lista, tono y estructura antes de empezar.' },
                            { step: '02. AVANCE', desc: 'Te envío muestra para aprobación y ajustes.' },
                            { step: '03. ENTREGA', desc: 'Recibes tus archivos en WAV HQ listos para sonar.' }
                        ].map((p, i) => (
                            <div key={i} style={{ textAlign: 'center', padding: '10px' }}>
                                <div style={{ color: '#00A3FF', fontWeight: '900', fontSize: '1.1rem', marginBottom: '8px' }}>{p.step}</div>
                                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0, lineHeight: '1.5' }}>{p.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Nota y CTA */}
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                            background: 'rgba(249,115,22,0.05)', 
                            border: '1px dashed rgba(249,115,22,0.3)', 
                            borderRadius: '12px', 
                            padding: '15px 20px', 
                            fontSize: '0.85rem', 
                            color: '#e2e8f0',
                            maxWidth: '750px',
                            margin: '0 auto 35px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <Clock size={16} color="#f97316" />
                            <span><strong>Nota:</strong> Precios base válidos para canciones con una duración máxima de <strong>4:00 minutos</strong>. Si el tema supera este tiempo, el presupuesto se ajusta proporcionalmente.</span>
                        </div>

                        <div>
                            <button 
                                onClick={() => window.open('https://wa.me/5215519805954?text=Hola,%20me%20interesa%20cotizar%20un%20multitrack%20personalizado.', '_blank')}
                                style={{ 
                                    padding: '18px 45px', 
                                    background: '#25D366', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: '50px', 
                                    fontSize: '1.1rem', 
                                    fontWeight: '900', 
                                    cursor: 'pointer', 
                                    boxShadow: '0 10px 30px rgba(37,211,102,0.3)', 
                                    transition: 'transform 0.2s, background-color 0.2s',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                                onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.backgroundColor = '#20ba56'; }}
                                onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.backgroundColor = '#25D366'; }}
                            >
                                <Smartphone size={20} /> COTIZAR SECUENCIA PERSONALIZADA
                            </button>
                        </div>
                    </div>

                </div>
            </section>

            <Footer />
        </div>
    );
}




