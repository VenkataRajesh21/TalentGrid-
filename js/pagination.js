/**
 * Pagination Module for Job Opportunities Portal
 * Manages pagination calculations and state.
 */

export class Pagination {
  /**
   * @param {number} itemsPerPage - Number of items to display per page
   */
  constructor(itemsPerPage = 6) {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
    this.totalItems = 0;
  }

  /**
   * Reset pagination back to page 1
   */
  reset() {
    this.currentPage = 1;
  }

  /**
   * Update the total count of items and ensure current page stays within bounds
   * @param {number} total 
   */
  setTotalItems(total) {
    this.totalItems = total;
    const maxPage = this.totalPages;
    if (this.currentPage > maxPage) {
      this.currentPage = maxPage || 1;
    }
  }

  /**
   * Get the total number of pages
   * @returns {number}
   */
  get totalPages() {
    return Math.ceil(this.totalItems / this.itemsPerPage) || 1;
  }

  /**
   * Slice an array of items for the current page
   * @param {any[]} items 
   * @returns {any[]}
   */
  getPageItems(items) {
    if (!items || !Array.isArray(items)) return [];
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return items.slice(startIndex, endIndex);
  }

  /**
   * Go to the next page
   * @returns {boolean} True if the page changed
   */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      return true;
    }
    return false;
  }

  /**
   * Go to the previous page
   * @returns {boolean} True if the page changed
   */
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      return true;
    }
    return false;
  }

  /**
   * Jump to a specific page number
   * @param {number} pageNum 
   * @returns {boolean} True if the page changed
   */
  goToPage(pageNum) {
    const page = parseInt(pageNum, 10);
    if (!isNaN(page) && page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      return true;
    }
    return false;
  }

  /**
   * Generate pagination details for rendering
   * @returns {Object}
   */
  getPaginationState() {
    return {
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      hasNext: this.currentPage < this.totalPages,
      hasPrev: this.currentPage > 1
    };
  }
}
