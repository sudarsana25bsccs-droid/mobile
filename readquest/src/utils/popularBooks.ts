import type { Book, BookReview, LibraryCatalogBook } from '../types';

export interface PopularBookItem {
  catalogBook: LibraryCatalogBook;
  avgRating: number;
  ratingCount: number;
  borrowCount: number;
  popularityScore: number;
}

export function computePopularBooks(
  catalog: LibraryCatalogBook[],
  userBooks: Book[],
  reviews: BookReview[]
): PopularBookItem[] {
  return catalog
    .map((item) => {
      const titleLower = item.title.toLowerCase();

      // Gather student ratings from reviews + completed user books
      const bookReviews = reviews.filter(
        (r) => r.bookTitle.toLowerCase() === titleLower
      );
      const ratedShelfBooks = userBooks.filter(
        (b) => b.title.toLowerCase() === titleLower && typeof b.rating === 'number'
      );

      const allRatings = [
        ...bookReviews.map((r) => r.rating),
        ...ratedShelfBooks.map((b) => b.rating as number),
      ];

      const ratingCount = allRatings.length;
      const avgRating =
        ratingCount > 0
          ? Number(
              (
                allRatings.reduce((sum, r) => sum + r, 0) / ratingCount
              ).toFixed(1)
            )
          : 4.5;

      // Combine catalog checkout count + shelf reading/completed records
      const shelfBorrowCount = userBooks.filter(
        (b) => b.title.toLowerCase() === titleLower && b.status !== 'wishlist'
      ).length;
      const catalogBorrows = item.checkedOutCopies ?? (item.available ? 0 : 1);
      const borrowCount = catalogBorrows + shelfBorrowCount;

      // Weighted popularity score from ratings + borrows
      const popularityScore = Number(
        (avgRating * 2 + borrowCount * 3 + ratingCount * 1.5).toFixed(1)
      );

      return {
        catalogBook: item,
        avgRating,
        ratingCount,
        borrowCount,
        popularityScore,
      };
    })
    .sort((a, b) => b.popularityScore - a.popularityScore);
}
