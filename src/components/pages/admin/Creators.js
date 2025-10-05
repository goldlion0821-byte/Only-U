import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { db } from "../../../firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";

export default function Creators() {
    const [creators, setCreators] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { t } = useTranslation();

    // Fetch all creators from Firebase
    const fetchCreators = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log('Fetching creators from Firebase...');
            
            // Get all creators
            const creatorsCollection = collection(db, 'creators');
            const creatorsSnapshot = await getDocs(creatorsCollection);
            const creatorsData = [];
            
            creatorsSnapshot.forEach((doc) => {
                const creatorData = doc.data();
                creatorsData.push({
                    id: doc.id,
                    userId: creatorData.userId || doc.id,
                    name: creatorData.name || 'Unknown Creator',
                    furiganaFamily: creatorData.furiganaFamily || '',
                    furiganaFirst: creatorData.furiganaFirst || '',
                    address: creatorData.address || '',
                    dob: creatorData.dob || '',
                    contentKind: creatorData.contentKind || '',
                    status: creatorData.status || 'pending',
                    createdAt: creatorData.createdAt || null,
                    updatedAt: creatorData.updatedAt || null,
                });
            });
            
            // Sort creators by creation date (newest first)
            creatorsData.sort((a, b) => {
                if (!a.createdAt) return 1;
                if (!b.createdAt) return -1;
                return new Date(b.createdAt) - new Date(a.createdAt);
            });
            
            console.log(`Found ${creatorsData.length} creators:`, creatorsData);
            setCreators(creatorsData);
        } catch (error) {
            console.error('Error fetching creators:', error);
            setError(`Failed to load creators: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // Handle approve creator
    const handleApprove = async (creatorId) => {
        try {
            const creatorRef = doc(db, 'creators', creatorId);
            await updateDoc(creatorRef, {
                status: 'approved',
                updatedAt: new Date().toISOString()
            });
            
            // Also update user document
            const userRef = doc(db, 'users', creatorId);
            await updateDoc(userRef, {
                creatorStatus: 'approved'
            });
            
            // Update local state
            setCreators(creators.map(creator => 
                creator.id === creatorId 
                    ? { ...creator, status: 'approved' }
                    : creator
            ));
            
            console.log(`Creator ${creatorId} approved successfully`);
            alert('Creator approved successfully!');
        } catch (error) {
            console.error('Error approving creator:', error);
            alert('Failed to approve creator. Please try again.');
        }
    };

    // Handle reject creator
    const handleReject = async (creatorId) => {
        try {
            const creatorRef = doc(db, 'creators', creatorId);
            await updateDoc(creatorRef, {
                status: 'rejected',
                updatedAt: new Date().toISOString()
            });
            
            // Also update user document
            const userRef = doc(db, 'users', creatorId);
            await updateDoc(userRef, {
                creatorStatus: 'rejected'
            });
            
            // Update local state
            setCreators(creators.map(creator => 
                creator.id === creatorId 
                    ? { ...creator, status: 'rejected' }
                    : creator
            ));
            
            console.log(`Creator ${creatorId} rejected successfully`);
            alert('Creator rejected.');
        } catch (error) {
            console.error('Error rejecting creator:', error);
            alert('Failed to reject creator. Please try again.');
        }
    };

    useEffect(() => {
        fetchCreators();
    }, []);

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('AdminPage.creatorPage.creatorMng')}</h2>
                <div className="flex items-center justify-between">
                    <p className="text-gray-600">Total Creators: {creators.length}</p>
                    <button
                        onClick={fetchCreators}
                        disabled={loading}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                    >
                        {loading ? 'Loading...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading creators...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center">
                        <div className="text-red-400 text-xl mr-3">⚠️</div>
                        <div>
                            <h3 className="text-red-800 font-medium">Error Loading Creators</h3>
                            <p className="text-red-600 text-sm mt-1">{error}</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchCreators}
                        className="mt-3 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                        Try Again
                    </button>
                </div>
            ) : creators.length === 0 ? (
                <div className="text-center py-12">
                    <div className="text-gray-400 text-4xl mb-4">🎨</div>
                    <p className="text-gray-600">No creator registrations found</p>
                </div>
            ) : (
                <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {t('AdminPage.userPage.name')}
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Furigana
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Content Type
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {t('AdminPage.status')}
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Registered At
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {t('AdminPage.action')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {creators.map((creator, index) => (
                                    <tr key={creator.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{creator.name}</div>
                                            <div className="text-sm text-gray-500">ID: {creator.userId}</div>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {creator.furiganaFamily} {creator.furiganaFirst}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                                                {creator.contentKind === 'generalAdult' ? 'General Adult' : creator.contentKind === 'gayBL' ? 'Gay/BL' : creator.contentKind}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                creator.status === 'approved'
                                                    ? 'bg-green-100 text-green-800'
                                                    : creator.status === 'rejected'
                                                    ? 'bg-red-100 text-red-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {creator.status.charAt(0).toUpperCase() + creator.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(creator.createdAt)}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                            {creator.status === 'pending' && (
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleApprove(creator.id)}
                                                        className="px-3 py-1 rounded text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(creator.id)}
                                                        className="px-3 py-1 rounded text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                            {creator.status === 'approved' && (
                                                <span className="text-green-600">✓ Approved</span>
                                            )}
                                            {creator.status === 'rejected' && (
                                                <span className="text-red-600">✗ Rejected</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}