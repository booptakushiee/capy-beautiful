import { Link } from 'react-router-dom';
import backArrow from '../../assets/back-arrow.svg';
import { useState, useEffect } from 'react';
import { getOrCreateUserId, getCapyState, updateCapyState, setCapyState } from '../../services/firestore';

function CapySelector() {
    const [selected, setSelected] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [loading, setLoading] = useState(true);
    const userId = getOrCreateUserId();

    // Capy pets with their emoji
    const pets = [
        { id: 1, name: 'Capy 1', emoji: '🦫' },
        { id: 2, name: 'Capy 2', emoji: '🦦' },
        { id: 3, name: 'Capy 3', emoji: '🦦' },
        { id: 4, name: 'Capy 4', emoji: '🦫' },
        { id: 5, name: 'Capy 5', emoji: '🦫' },
    ];

    const handleSelectCapy = (capyId) => {
        if (!confirmed) {
            setSelected(capyId);
        }
    };

    useEffect(() => {
        getCapyState(userId).then((saved) => {
            if (saved?.selectedCapyId != null) {
                setSelected(saved.selectedCapyId);
                setConfirmed(true);
            }
            setLoading(false);
        });
    }, [userId]);

    const handleConfirm = async () => {
        if (selected) {
            setConfirmed(true);
            try {
                const saved = await getCapyState(userId);
                const payload = { selectedCapyId: selected };
                if (saved) {
                    await updateCapyState(userId, payload);
                } else {
                    await setCapyState(userId, payload);
                }
            } catch (err) {
                console.error('Failed to save selection to Firestore:', err);
            }
        }
    };

    const handleNewSelection = async () => {
        setSelected(null);
        setConfirmed(false);
        try {
            await updateCapyState(userId, { selectedCapyId: null });
        } catch (err) {
            console.error('Failed to update Firestore:', err);
        }
    };

    // Capy selection card component
    const CapyCard = ({ pet, isSelected, isDisabled }) => (
        <div 
            onClick={() => handleSelectCapy(pet.id)}
            style={{
                padding: '20px',
                borderRadius: '15px',
                border: isSelected ? '3px solid #7c3aed' : '2px solid #ccc',
                background: isSelected ? '#f0f0f0' : 'white',
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                textAlign: 'center',
                transition: 'all 0.25s',
                opacity: isDisabled ? 0.5 : 1,
                minHeight: '150px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            <p style={{ fontSize: '4em', margin: 0 }}>{pet.emoji}</p>
        </div>
    );

    if (loading) {
        return (
            <div>
                <h1>Choose One To Be Your Friend!</h1>
                <p style={{ textAlign: 'center', margin: '20px' }}>Loading...</p>
            </div>
        );
    }

    return (
        <div>
            <h1>Choose One To Be Your Friend!</h1>
            
            {/* Grid for first 4 capys */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', margin: '30px 0' }}>
                {pets.slice(0, 4).map(pet => (
                    <CapyCard 
                        key={pet.id}
                        pet={pet}
                        isSelected={selected === pet.id}
                        isDisabled={confirmed}
                    />
                ))}
            </div>

            {/* 5th capy - standalone */}
            <div style={{ textAlign: 'center', margin: '20px 0' }}>
                <div style={{ maxWidth: '200px', margin: '0 auto' }}>
                    <CapyCard 
                        pet={pets[4]}
                        isSelected={selected === 5}
                        isDisabled={confirmed}
                    />
                </div>
            </div>

            {/* Selection confirmation */}
            {selected && !confirmed && (
                <div style={{ margin: '20px 0', textAlign: 'center' }}>
                    <p style={{ fontSize: '1.1em', marginBottom: '15px' }}>
                        You selected {pets[selected - 1].name}. Confirm?
                    </p>
                    <button 
                        onClick={handleConfirm}
                        style={{
                            borderRadius: '15px',
                            border: '2px solid #7c3aed',
                            padding: '10px 25px',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            background: '#7c3aed',
                            color: 'white',
                            cursor: 'pointer',
                            marginRight: '10px'
                        }}
                    >
                        Confirm
                    </button>
                    <button 
                        onClick={() => setSelected(null)}
                        style={{
                            borderRadius: '15px',
                            border: '2px solid #999',
                            padding: '10px 25px',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            background: 'white',
                            color: 'black',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            )}

            {/* Confirmed selection */}
            {confirmed && (
                <div style={{ margin: '20px 0', textAlign: 'center' }}>
                    <p style={{ fontSize: '1.3em', fontWeight: 'bold', color: '#7c3aed', marginBottom: '15px' }}>
                        ✓ {pets[selected - 1].name} is now your friend!
                    </p>
                    <button 
                        onClick={handleNewSelection}
                        style={{
                            borderRadius: '15px',
                            border: '2px solid #999',
                            padding: '10px 25px',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            background: 'white',
                            color: 'black',
                            cursor: 'pointer',
                            marginRight: '10px'
                        }}
                    >
                        Choose Again
                    </button>
                    <Link to="/capy">
                        <button 
                            style={{
                                borderRadius: '15px',
                                border: '2px solid #7c3aed',
                                padding: '10px 25px',
                                fontSize: '1em',
                                fontWeight: 'bold',
                                background: '#7c3aed',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Petting Time!
                        </button>
                    </Link>
                </div>
            )}

            {/* Back button */}
            <Link to="/">
                <button className="button">
                    <img src={backArrow} alt="Back" />
                </button>
            </Link>
        </div>
    )
}

export default CapySelector;