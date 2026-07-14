import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target,
  AlertCircle
} from 'lucide-react';

interface UncertaintyChartProps {
  confidenceData: number[];
  modelNames: string[];
  consensusConfidence: number;
  uncertaintyLevel: 'low' | 'medium' | 'high';
  title?: string;
  showStatistics?: boolean;
  height?: number;
  className?: string;
}

const UncertaintyChart: React.FC<UncertaintyChartProps> = ({
  confidenceData,
  modelNames,
  consensusConfidence,
  uncertaintyLevel,
  title = 'Uncertainty Distribution',
  showStatistics = true,
  height = 200,
  className = ''
}) => {
  // Calculate statistics
  const statistics = useMemo(() => {
    const mean = confidenceData.reduce((sum, val) => sum + val, 0) / confidenceData.length;
    const variance = confidenceData.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / confidenceData.length;
    const stdDev = Math.sqrt(variance);
    const min = Math.min(...confidenceData);
    const max = Math.max(...confidenceData);
    
    return {
      mean,
      stdDev,
      min,
      max,
      range: max - min,
      cv: stdDev / mean // coefficient of variation
    };
  }, [confidenceData]);

  // Generate histogram data
  const histogramData = useMemo(() => {
    const buckets = [
      { range: [0.9, 1.0], label: '90-100%', color: 'bg-green-500' },
      { range: [0.8, 0.89], label: '80-89%', color: 'bg-blue-500' },
      { range: [0.7, 0.79], label: '70-79%', color: 'bg-yellow-500' },
      { range: [0.6, 0.69], label: '60-69%', color: 'bg-orange-500' },
      { range: [0.0, 0.59], label: '<60%', color: 'bg-red-500' }
    ];

    return buckets.map(bucket => {
      const count = confidenceData.filter(val => 
        val >= bucket.range[0] && val <= bucket.range[1]
      ).length;
      const percentage = confidenceData.length > 0 ? (count / confidenceData.length) * 100 : 0;
      
      return {
        ...bucket,
        count,
        percentage
      };
    });
  }, [confidenceData]);

  const getUncertaintyColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getUncertaintyIcon = (level: string) => {
    switch (level) {
      case 'low': return <Target className="w-4 h-4" />;
      case 'medium': return <BarChart3 className="w-4 h-4" />;
      case 'high': return <AlertCircle className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            {title}
          </CardTitle>
          <Badge variant="outline" className={getUncertaintyColor(uncertaintyLevel)}>
            {getUncertaintyIcon(uncertaintyLevel)}
            <span className="ml-1">
              {uncertaintyLevel === 'low' ? 'Thấp' : 
               uncertaintyLevel === 'medium' ? 'Vừa' : 'Cao'}
            </span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Confidence Distribution Chart */}
        <div>
          <h4 className="font-semibold mb-3">Phân bố độ tin cậy</h4>
          <div className="space-y-2">
            {histogramData.map((bucket, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-16 text-sm text-gray-600">{bucket.label}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                  <div 
                    className={`h-full rounded-full ${bucket.color} transition-all duration-300`}
                    style={{ width: `${bucket.percentage}%` }}
                  />
                  {bucket.percentage > 10 && (
                    <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-medium">
                      {Math.round(bucket.percentage)}%
                    </div>
                  )}
                </div>
                <div className="w-16 text-sm text-right text-gray-600">
                  {bucket.count}/{confidenceData.length}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model Confidence Timeline */}
        <div>
          <h4 className="font-semibold mb-3">Độ tin cậy từng mô hình</h4>
          <div className="relative" style={{ height: `${height}px` }}>
            {/* Background grid */}
            <div className="absolute inset-0 grid grid-cols-1" style={{ gridTemplateRows: 'repeat(5, 1fr)' }}>
              {[1.0, 0.8, 0.6, 0.4, 0.2].map((value, index) => (
                <div key={index} className="border-t border-gray-200 flex items-center">
                  <span className="text-xs text-gray-500 w-8">{Math.round(value * 100)}%</span>
                </div>
              ))}
            </div>

            {/* Consensus line */}
            <div 
              className="absolute left-8 right-0 border-t-2 border-dashed border-blue-500"
              style={{ top: `${(1 - consensusConfidence) * height}px` }}
            >
              <span className="absolute -right-16 -top-2 text-xs text-blue-600 bg-blue-50 px-1 rounded">
                Consensus
              </span>
            </div>

            {/* Confidence bars */}
            <div className="absolute left-8 right-0 bottom-0 flex items-end justify-between" style={{ height: '100%' }}>
              {confidenceData.map((confidence, index) => (
                <div key={index} className="flex flex-col items-center flex-1 mx-1">
                  <div 
                    className={`w-full rounded-t transition-all duration-300 ${
                      confidence >= 0.8 ? 'bg-green-500' :
                      confidence >= 0.6 ? 'bg-blue-500' :
                      confidence >= 0.4 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ height: `${confidence * 100}%` }}
                    title={`${modelNames[index]}: ${Math.round(confidence * 100)}%`}
                  />
                  <div className="text-xs text-gray-600 mt-2 text-center truncate max-w-16">
                    {modelNames[index]?.split(' ')[0] || `M${index + 1}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Statistical Summary */}
        {showStatistics && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-3 bg-blue-50 rounded-lg text-center">
              <div className="text-lg font-bold text-blue-600">
                {Math.round(statistics.mean * 100)}%
              </div>
              <div className="text-xs text-blue-700">Trung bình</div>
            </div>
            
            <div className="p-3 bg-purple-50 rounded-lg text-center">
              <div className="text-lg font-bold text-purple-600">
                ±{Math.round(statistics.stdDev * 100)}%
              </div>
              <div className="text-xs text-purple-700">Độ lệch chuẩn</div>
            </div>
            
            <div className="p-3 bg-orange-50 rounded-lg text-center">
              <div className="text-lg font-bold text-orange-600">
                {Math.round(statistics.range * 100)}%
              </div>
              <div className="text-xs text-orange-700">Khoảng biến thiên</div>
            </div>
          </div>
        )}

        {/* Confidence Analysis */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Phân tích độ tin cậy
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="flex justify-between mb-1">
                <span>Stability Score:</span>
                <span className="font-mono">{(1 - statistics.cv).toFixed(3)}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Coefficient of Variation:</span>
                <span className="font-mono">{statistics.cv.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span>Consensus Deviation:</span>
                <span className="font-mono">
                  {Math.abs(statistics.mean - consensusConfidence).toFixed(3)}
                </span>
              </div>
            </div>
            
            <div>
              <div className="flex items-center space-x-2 mb-2">
                {statistics.mean > consensusConfidence ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-green-600">Above consensus</span>
                  </>
                ) : statistics.mean < consensusConfidence ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                    <span className="text-red-600">Below consensus</span>
                  </>
                ) : (
                  <>
                    <Target className="w-4 h-4 text-blue-500" />
                    <span className="text-blue-600">Matches consensus</span>
                  </>
                )}
              </div>
              
              <div className="text-xs text-gray-600">
                {statistics.cv < 0.1 ? 'Low variability - stable predictions' :
                 statistics.cv < 0.2 ? 'Moderate variability - acceptable range' :
                 'High variability - requires attention'}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UncertaintyChart;