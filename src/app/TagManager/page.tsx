'use client';
import { useState } from 'react';

const TagManager = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const allTags = {
    Quality: ['New Lead', 'Starred', 'Hot Lead'],
    Strategy: ['Wholesale Deal', 'Subdivide', 'Buy & Flip'],
    Size: ['<1 Acre', '1-5 Acres', '5+ Acres'],
    Location: ['Mohave County', 'Pinal County', 'Arizona'],
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveTags = () => {
    console.log('Saving tags:', selectedTags);
    setShowModal(false);
    // You can call your API to save tags here
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="px-3 py-1 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 transition"
      >
        Add Tags
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-[500px] max-h-[80vh] overflow-y-auto shadow-lg">
            <h2 className="text-lg font-semibold mb-4">Add Tags to Lead</h2>

            {Object.entries(allTags).map(([category, tags]) => (
              <div key={category} className="mb-4">
                <h3 className="text-sm font-bold mb-2">{category}</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 text-xs rounded-full border ${
                        selectedTags.includes(tag)
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-1 bg-gray-300 text-sm rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTags}
                className="px-4 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
              >
                Save Tags
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TagManager;
