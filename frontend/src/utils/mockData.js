export const mockData = {
  folders: [],
  papers: []
};

// Helper function to generate sample data if needed
export const generateSampleData = () => {
  return {
    folders: [
      {
        id: '1',
        name: 'Sample Mathematics',
        description: 'Mathematics question papers and materials',
        createdAt: 'Mar 10, 2024',
        paperCount: 1
      }
    ],
    papers: [
      {
        id: '1',
        folderId: '1',
        title: 'Sample Mathematics Paper.pdf',
        uploadedAt: 'Mar 10, 2024',
        size: '245 KB'
      }
    ]
  };
};