import { Link } from 'react-router-dom';
import backArrow from '../../assets/back-arrow.svg';
import { useState, useEffect } from 'react';
import { getOrCreateUserId, getCapyState, updateCapyState, setCapyState, subscribeCapyState } from '../../services/firestore';

function CapyStatus() {
    const [mood, setMood] = useState('Happy');
    const [petCount, setPetCount] = useState(0);
    const [affinityLevel, setAffinityLevel] = useState(1);
    const [loading, setLoading] = useState(true);
    const moods = ['Excited', 'Happy', 'Playful', 'Sleepy', 'Curious'];

    const affinityLevels = [
        { level: 1, petThreshold: 5 },
        { level: 2, petThreshold: 15 },
        { level: 3, petThreshold: 35 },
        { level: 4, petThreshold: 45 },
        { level: 5, petThreshold: 70 },
        { level: 6, petThreshold: 90 },
        { level: 7, petThreshold: 110 },
        { level: 8, petThreshold: 140 },
        { level: 9, petThreshold: 160 },
        { level: 10, petThreshold: 200 },
    ];

    const userId = getOrCreateUserId();

    const getAffinityLevel = (petsCount) => {
        for (let i = affinityLevels.length - 1; i >= 0; i--) {
            if (petsCount >= affinityLevels[i].petThreshold) {
                return affinityLevels[i].level;
            }
        }
        return 1;
    };

    // Load state from Firestore on mount and subscribe to real-time updates
    useEffect(() => {
        let unsubscribe;
        (async () => {
            const saved = await getCapyState(userId);
            if (saved) {
                if (saved.petCount != null) {
                    setPetCount(saved.petCount);
                    // Load affinity level from Firestore, or calculate it if not present
                    const level = saved.affinityLevel != null ? saved.affinityLevel : getAffinityLevel(saved.petCount);
                    setAffinityLevel(level);
                }
                if (saved.mood) setMood(saved.mood);
            } else {
                const randomMood = moods[Math.floor(Math.random() * moods.length)];
                setMood(randomMood);
            }
            setLoading(false);
            unsubscribe = subscribeCapyState(userId, (data) => {
                if (data) {
                    if (data.petCount != null) {
                        setPetCount(data.petCount);
                        // Update affinity level from Firestore or calculate it
                        const level = data.affinityLevel != null ? data.affinityLevel : getAffinityLevel(data.petCount);
                        setAffinityLevel(level);
                    }
                    if (data.mood) setMood(data.mood);
                }
            });
        })();
        return () => unsubscribe?.();
    }, [userId]);

    const getNextLevelThreshold = (currentLevel) => {
        const nextLevelIndex = currentLevel < affinityLevels.length ? currentLevel : affinityLevels.length - 1;
        return affinityLevels[nextLevelIndex].petThreshold;
    };

    const handlePet = async () => {
        const randomMood = moods[Math.floor(Math.random() * moods.length)];
        const newCount = petCount + 1;
        const newLevel = getAffinityLevel(newCount);
        
        setMood(randomMood);
        setPetCount(newCount);
        setAffinityLevel(newLevel);
        
        try {
            const saved = await getCapyState(userId);
            const updateData = { 
                petCount: newCount, 
                mood: randomMood,
                affinityLevel: newLevel 
            };
            if (saved) {
                await updateCapyState(userId, updateData);
            } else {
                await setCapyState(userId, updateData);
            }
        } catch (err) {
            console.error('Failed to save to Firestore:', err);
        }
    };

    const currentLevel = affinityLevel;
    const nextLevelThreshold = currentLevel < 10 ? affinityLevels[currentLevel].petThreshold : affinityLevels[9].petThreshold;
    const currentLevelThreshold = currentLevel > 1 ? affinityLevels[currentLevel - 2].petThreshold : 0;
    const progressToNextLevel = petCount - currentLevelThreshold;
    const progressNeeded = nextLevelThreshold - currentLevelThreshold;
    const progressPercentage = progressNeeded > 0 ? (progressToNextLevel / progressNeeded) * 100 : 100;

    const getMoodEmoji = (moodText) => {
        const moodMap = {
            'Excited': '😍',
            'Happy': '😊',
            'Playful': '🤪',
            'Sleepy': '😴',
            'Curious': '🤨'
        };
        return moodMap[moodText] || '😊';
    };

    if (loading) {
        return (
            <div>
                <h1>Your Pet's Status</h1>
                <p style={{ textAlign: 'center', margin: '20px' }}>Loading...</p>
            </div>
        );
    }

    return (
        <div>
            <h1>Your Pet's Status</h1>
            
            <div style={{
                background: 'white',
                color: 'black',
                padding: '30px',
                borderRadius: '15px',
                maxWidth: '400px',
                margin: '20px auto',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
                {/* Pet Capy Emoji */}
                <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <p style={{ fontSize: '5em', margin: '0' }}>🦫</p>
                </div>

                {/* Mood Section */}
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <p style={{ fontSize: '0.9em', color: '#666', margin: '5px 0' }}>
                        MOOD: <span style={{ fontWeight: 'bold', color: '#7c3aed' }}>{mood.toUpperCase()}</span>
                    </p>
                    <p style={{ fontSize: '2em', margin: '0' }}>{getMoodEmoji(mood)}</p>
                </div>

                {/* Affinity Level */}
                <div style={{ marginBottom: '20px' }}>
                    <p style={{ fontSize: '0.9em', color: '#666', margin: '5px 0' }}>
                        AFFINITY LEVEL: <span style={{ fontWeight: 'bold', color: '#7c3aed' }}>{currentLevel}</span>
                    </p>
                </div>

                {/* Progress Bar or Max Level Message */}
                {currentLevel < 10 ? (
                    <>
                        <div style={{
                            background: '#e0e0e0',
                            borderRadius: '10px',
                            height: '20px',
                            overflow: 'hidden',
                            marginBottom: '20px'
                        }}>
                            <div style={{
                                background: '#7c3aed',
                                height: '100%',
                                width: `${progressPercentage}%`,
                                transition: 'width 0.3s ease'
                            }}></div>
                        </div>
                        <p style={{ fontSize: '0.8em', color: '#666', margin: '5px 0', textAlign: 'center' }}>
                            {progressToNextLevel} / {progressNeeded} to Level {currentLevel + 1}
                        </p>
                    </>
                ) : (
                    <div style={{
                        background: '#7c3aed',
                        color: 'white',
                        padding: '15px',
                        borderRadius: '12px',
                        marginBottom: '20px',
                        textAlign: 'center'
                    }}>
                        <p style={{ fontSize: '1.2em', fontWeight: 'bold', margin: '10px 0' }}>
                            🎉 MAX LEVEL REACHED! 🎉
                        </p>
                        <p style={{ fontSize: '0.9em', margin: '5px 0' }}>
                            Your capybara has reached the maximum affinity level!
                        </p>
                    </div>
                )}

                {/* Pet Button or Max Level Options */}
                {currentLevel < 10 ? (
                    <button
                        onClick={handlePet}
                        style={{
                            width: '100%',
                            padding: '15px',
                            borderRadius: '12px',
                            border: '2px solid #7c3aed',
                            background: '#7c3aed',
                            color: 'white',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            marginBottom: '15px',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#6d28d9'}
                        onMouseOut={(e) => e.target.style.background = '#7c3aed'}
                    >
                        PET! 
                    </button>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                        <Link to="/select">
                            <button 
                                style={{
                                    width: '100%',
                                    padding: '15px',
                                    borderRadius: '12px',
                                    border: '2px solid #7c3aed',
                                    background: '#7c3aed',
                                    color: 'white',
                                    fontSize: '1em',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={(e) => e.target.style.background = '#6d28d9'}
                                onMouseOut={(e) => e.target.style.background = '#7c3aed'}
                            >
                                Choose Another Capy
                            </button>
                        </Link>
                        <Link to="/">
                            <button 
                                style={{
                                    width: '100%',
                                    padding: '15px',
                                    borderRadius: '12px',
                                    border: '2px solid #999',
                                    background: 'white',
                                    color: 'black',
                                    fontSize: '1em',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={(e) => e.target.style.background = '#e0e0e0'}
                                onMouseOut={(e) => e.target.style.background = 'white'}
                            >
                                Back to Home
                            </button>
                        </Link>
                    </div>
                )}

                {/* Pet Count */}
                <p style={{ fontSize: '0.9em', color: '#666', textAlign: 'center', margin: '10px 0' }}>
                    Petting count: {petCount}
                </p>
            </div>

            {/* Back Button */}
            <Link to="/">
                <button className="button">
                    <img src={backArrow} alt="Back" />
                </button>
            </Link>
        </div>
    )
}

export default CapyStatus;