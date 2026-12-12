import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';

function MainPage() {
    const [gifts, setGifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGifts = async () => {
            try {
                const response = await fetch(`${urlConfig.backendUrl}/api/gifts`);
                if (!response.ok) throw new Error(`Unable to load gifts (${response.status})`);
                const data = await response.json();
                setGifts(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchGifts();
    }, []);

    const goToDetailsPage = (productId) => navigate(`/app/gifts/${productId}`);

    const formatDate = (timestamp) => {
        if (!timestamp) return 'Date unavailable';
        return new Date(timestamp * 1000).toLocaleDateString();
    };

    const getConditionClass = (condition) =>
        condition === 'New' ? 'list-group-item-success' : 'list-group-item-warning';

    if (loading) return <div className="container mt-5">Loading gifts...</div>;
    if (error) return <div className="container mt-5 alert alert-danger">{error}</div>;

    return (
        <div className="container mt-5">
            <h1 className="mb-4">Available Gifts</h1>
            {gifts.length === 0 ? <p>No gifts are available right now.</p> : (
                <div className="row">
                    {gifts.map((gift) => (
                        <div key={gift.id || gift._id} className="col-md-4 mb-4">
                            <div className="card product-card h-100">
                                {gift.image ? <img src={gift.image} className="card-img-top" alt={gift.name} style={{height: '220px', objectFit: 'cover'}} /> : <div className="p-5 text-center">No Image Available</div>}
                                <div className="card-body">
                                    <h5 className="card-title">{gift.name}</h5>
                                    <p className={`card-text list-group-item ${getConditionClass(gift.condition)}`}>{gift.condition}</p>
                                    <p className="card-text">{gift.category}</p>
                                    <p className="card-text"><small className="text-muted">Added: {formatDate(gift.date_added)}</small></p>
                                    <button onClick={() => goToDetailsPage(gift.id || gift._id)} className="btn btn-primary">View Details</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MainPage;
