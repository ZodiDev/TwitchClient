import { useSearchParams, Link } from 'react-router-dom';

export const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-6">Search Results for "{query}"</h1>
            <div className="space-y-4">
                 <div className="p-4 bg-neutral-800 rounded-lg text-neutral-400">
                     Search API integration pending. 
                     <br/>
                     <Link to={`/${query}`} className="text-purple-400 hover:underline block mt-2">
                         Go to channel: <strong>{query}</strong>
                     </Link>
                 </div>
            </div>
        </div>
    );
};
