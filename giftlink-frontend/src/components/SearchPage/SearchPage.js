import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { urlConfig } from '../../config';

function SearchPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedCondition, setSelectedCondition] = useState('');
    const [ageRange, setAgeRange] = useState(10);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const categories = ['Living', 'Bedroom', 'Bathroom', 'Kitchen', 'Office'];
    const conditions = ['New', 'Like New', 'Older'];
    const navigate = useNavigate();

    const fetchSearchResults = async () => {
        try {
            setLoading(true);
            setError('');
            const params = new URLSearchParams();
            if (searchQuery.trim()) params.set('name', searchQuery.trim());
            if (selectedCategory) params.set('category', selectedCategory);
            if (selectedCondition) params.set('condition', selectedCondition);
            params.set('age_years', String(ageRange));
            const response = await fetch(`${urlConfig.backendUrl}/api/search?${params.toString()}`);
            if (!response.ok) throw new Error(`Search failed (${response.status})`);
            setSearchResults(await response.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSearchResults();
        // Initial fetch only; filters are submitted with the Search button.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const goToDetailsPage = (productId) => {
        navigate(`/app/gifts/${productId}`);
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="filter-section mb-3 p-3 border rounded">
                        <h5>Filters</h5>
                        <div className="d-flex flex-column gap-3">
                            <label>
                                Category
                                <select className="form-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                                    <option value="">All categories</option>
                                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                                </select>
                            </label>
                            <label>
                                Condition
                                <select className="form-select" value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value)}>
                                    <option value="">All conditions</option>
                                    {conditions.map((condition) => <option key={condition} value={condition}>{condition}</option>)}
                                </select>
                            </label>
                            <label>
                                Maximum age: {ageRange} years
                                <input className="form-range" type="range" min="0" max="10" step="0.5" value={ageRange} onChange={(e) => setAgeRange(Number(e.target.value))} />
                            </label>
                        </div>
                    </div>
                    <div className="input-group mb-3">
                        <input className="form-control" type="text" placeholder="Search gifts by name" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') fetchSearchResults(); }} />
                        <button className="btn btn-primary" type="button" onClick={fetchSearchResults}>Search</button>
                    </div>
                    {loading && <p>Loading gifts...</p>}
                    {error && <div className="alert alert-danger">{error}</div>}
                    {!loading && !error && searchResults.length === 0 && <p>No gifts match your search.</p>}
                    <div className="row">
                        {searchResults.map((gift) => (
                            <div className="col-md-6 mb-3" key={gift.id || gift._id}>
                                <div className="card h-100">
                                    {gift.image && <img src={gift.image} className="card-img-top" alt={gift.name} style={{height: '180px', objectFit: 'cover'}} />}
                                    <div className="card-body">
                                        <h5 className="card-title">{gift.name}</h5>
                                        <p className="card-text">{gift.category} · {gift.condition}</p>
                                        <p className="card-text">Age: {gift.age_years} years</p>
                                        <button className="btn btn-outline-primary" onClick={() => goToDetailsPage(gift.id || gift._id)}>View Details</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SearchPage;
