import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Review } from '@shared/schema';
import { formatDate } from '@/lib/utils';

interface PropertyReviewsProps {
  propertyId: number;
}

const PropertyReviews = ({ propertyId }: PropertyReviewsProps) => {
  const [visibleReviews, setVisibleReviews] = useState(3);
  
  const { data: reviews, isLoading, error } = useQuery<Review[]>({
    queryKey: [`/api/properties/${propertyId}/reviews`],
    enabled: !!propertyId,
  });

  // Reset visible reviews when property changes
  useEffect(() => {
    setVisibleReviews(3);
  }, [propertyId]);

  const showMoreReviews = () => {
    setVisibleReviews(prev => prev + 5);
  };

  if (isLoading) {
    return (
      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Reviews</h2>
        <div className="space-y-4">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="flex space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="mt-8 text-red-500">Failed to load reviews</div>;
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Reviews</h2>
        <p className="text-gray-500 dark:text-gray-400">No reviews yet for this property</p>
      </div>
    );
  }

  const displayedReviews = reviews.slice(0, visibleReviews);

  return (
    <div className="mt-0 border-t border-gray-200 dark:border-gray-800 pt-6">
      <h2 className="text-2xl font-semibold mb-4">
        <div className="flex items-center">
          <Star className="h-5 w-5 fill-primary text-primary mr-2" />
          <span>{reviews.length} Reviews</span>
        </div>
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {displayedReviews.map((review) => (
          <div key={review.id} className="space-y-2">
            <div className="flex items-center space-x-2">
              <Avatar>
                {review.userImage ? (
                  <AvatarImage src={review.userImage} alt={review.userName} />
                ) : null}
                <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{review.userName}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(review.date || new Date())}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 mb-1">
              {[...Array(5)].map((_, index) => (
                <Star 
                  key={index} 
                  className={`h-4 w-4 ${
                    index < review.rating 
                      ? "fill-primary text-primary" 
                      : "text-gray-300 dark:text-gray-600"
                  }`} 
                />
              ))}
            </div>
            
            <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
          </div>
        ))}
      </div>
      
      {reviews.length > visibleReviews && (
        <Button 
          variant="outline" 
          onClick={showMoreReviews}
          className="mt-4"
        >
          Show more reviews
        </Button>
      )}
    </div>
  );
};

export default PropertyReviews;