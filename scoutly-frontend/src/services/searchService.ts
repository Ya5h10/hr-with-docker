import api from './api';
import type {
  SearchQuery,
  SearchResponse,
  SavedSearch,
  SearchHistory,
  SearchSuggestion,
  CreateSavedSearchData,
  BulkActionRequest,
  SearchAnalytics,
  SearchTemplate,
} from '@/types';

class SearchService {
  /**
   * Perform search
   */
  async search(query: SearchQuery): Promise<SearchResponse> {
    const response = await api.post<SearchResponse>('/search', query);
    return response.data;
  }

  /**
   * Get search suggestions
   */
  async getSuggestions(query: string): Promise<SearchSuggestion[]> {
    const response = await api.get<SearchSuggestion[]>('/search/suggestions', {
      params: { q: query },
    });
    return response.data;
  }

  /**
   * Get saved searches
   */
  async getSavedSearches(): Promise<SavedSearch[]> {
    const response = await api.get<SavedSearch[]>('/search/saved');
    return response.data;
  }

  /**
   * Get a single saved search
   */
  async getSavedSearchById(id: string): Promise<SavedSearch> {
    const response = await api.get<SavedSearch>(`/search/saved/${id}`);
    return response.data;
  }

  /**
   * Create saved search
   */
  async createSavedSearch(data: CreateSavedSearchData): Promise<SavedSearch> {
    const response = await api.post<SavedSearch>('/search/saved', data);
    return response.data;
  }

  /**
   * Update saved search
   */
  async updateSavedSearch(id: string, data: Partial<CreateSavedSearchData>): Promise<SavedSearch> {
    const response = await api.patch<SavedSearch>(`/search/saved/${id}`, data);
    return response.data;
  }

  /**
   * Delete saved search
   */
  async deleteSavedSearch(id: string): Promise<void> {
    await api.delete(`/search/saved/${id}`);
  }

  /**
   * Run saved search
   */
  async runSavedSearch(id: string): Promise<SearchResponse> {
    const response = await api.post<SearchResponse>(`/search/saved/${id}/run`);
    return response.data;
  }

  /**
   * Get search history
   */
  async getSearchHistory(limit: number = 20): Promise<SearchHistory[]> {
    const response = await api.get<SearchHistory[]>('/search/history', {
      params: { limit },
    });
    return response.data;
  }

  /**
   * Clear search history
   */
  async clearSearchHistory(): Promise<void> {
    await api.delete('/search/history');
  }

  /**
   * Get search templates
   */
  async getTemplates(): Promise<SearchTemplate[]> {
    const response = await api.get<SearchTemplate[]>('/search/templates');
    return response.data;
  }

  /**
   * Perform bulk action on search results
   */
  async bulkAction(request: BulkActionRequest): Promise<{
    success: number;
    failed: number;
    errors?: string[];
  }> {
    const response = await api.post('/search/bulk-action', request);
    return response.data;
  }

  /**
   * Export search results
   */
  async exportResults(query: SearchQuery, format: 'csv' | 'xlsx' = 'xlsx'): Promise<Blob> {
    const response = await api.post(
      '/search/export',
      { query, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Get search analytics
   */
  async getAnalytics(): Promise<SearchAnalytics> {
    const response = await api.get<SearchAnalytics>('/search/analytics');
    return response.data;
  }

  /**
   * Save search to favorites
   */
  async toggleFavorite(id: string): Promise<SavedSearch> {
    const response = await api.post<SavedSearch>(`/search/saved/${id}/toggle-favorite`);
    return response.data;
  }

  /**
   * Share saved search
   */
  async shareSavedSearch(id: string, userIds: string[]): Promise<SavedSearch> {
    const response = await api.post<SavedSearch>(`/search/saved/${id}/share`, {
      user_ids: userIds,
    });
    return response.data;
  }
}

export const searchService = new SearchService();

