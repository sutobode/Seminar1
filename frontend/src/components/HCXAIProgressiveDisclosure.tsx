import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  BookOpen, 
  GraduationCap,
  Eye,
  EyeOff,
  BarChart3,
  AlertCircle,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export type LiteracyLevel = 'beginner' | 'intermediate' | 'expert';

export interface ProgressiveContent {
  beginner: {
    title: string;
    content: string;
    visual?: React.ReactNode;
  };
  intermediate: {
    title: string;
    content: string;
    details: string[];
    visual?: React.ReactNode;
  };
  expert: {
    title: string;
    content: string;
    technical_details: string[];
    metrics?: Record<string, number>;
    visual?: React.ReactNode;
  };
}

interface HCXAIProgressiveDisclosureProps {
  title: string;
  content: ProgressiveContent;
  initialLevel?: LiteracyLevel;
  allowLevelChange?: boolean;
  showLevelIndicator?: boolean;
  className?: string;
}

const HCXAIProgressiveDisclosure: React.FC<HCXAIProgressiveDisclosureProps> = ({
  title,
  content,
  initialLevel = 'intermediate',
  allowLevelChange = true,
  showLevelIndicator = true,
  className = ''
}) => {
  const [currentLevel, setCurrentLevel] = useState<LiteracyLevel>(initialLevel);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const getLevelIcon = (level: LiteracyLevel) => {
    switch (level) {
      case 'beginner':
        return <BookOpen className="w-4 h-4" />;
      case 'intermediate':
        return <BarChart3 className="w-4 h-4" />;
      case 'expert':
        return <GraduationCap className="w-4 h-4" />;
    }
  };

  const getLevelColor = (level: LiteracyLevel) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'expert':
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  const getLevelLabel = (level: LiteracyLevel) => {
    switch (level) {
      case 'beginner':
        return 'Cơ bản';
      case 'intermediate':
        return 'Trung bình';
      case 'expert':
        return 'Chuyên gia';
    }
  };

  const renderContent = () => {
    const levelContent = content[currentLevel];
    
    switch (currentLevel) {
      case 'beginner':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
              <h4 className="font-semibold text-green-800 mb-2">{levelContent.title}</h4>
              <p className="text-green-700 leading-relaxed">{levelContent.content}</p>
            </div>
            {levelContent.visual && (
              <div className="mt-4">
                {levelContent.visual}
              </div>
            )}
            
            {allowLevelChange && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentLevel('intermediate')}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <Info className="w-4 h-4 mr-2" />
                  Xem thêm chi tiết
                </Button>
              </div>
            )}
          </div>
        );

      case 'intermediate':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
              <h4 className="font-semibold text-blue-800 mb-2">{levelContent.title}</h4>
              <p className="text-blue-700 leading-relaxed mb-3">{levelContent.content}</p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-800">Chi tiết phân tích:</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDetails(!showDetails)}
                    className="h-auto p-1 text-blue-600"
                  >
                    {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                
                {showDetails && (
                  <ul className="space-y-1">
                    {levelContent.details.map((detail, index) => (
                      <li key={index} className="flex items-start text-sm text-blue-700">
                        <CheckCircle className="w-3 h-3 mt-1 mr-2 text-blue-500 flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            
            {levelContent.visual && (
              <div className="mt-4">
                {levelContent.visual}
              </div>
            )}
            
            {allowLevelChange && (
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentLevel('beginner')}
                  className="text-green-600 border-green-200 hover:bg-green-50"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Đơn giản hóa
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentLevel('expert')}
                  className="text-purple-600 border-purple-200 hover:bg-purple-50"
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Chi tiết kỹ thuật
                </Button>
              </div>
            )}
          </div>
        );

      case 'expert':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded-r-lg">
              <h4 className="font-semibold text-purple-800 mb-2">{levelContent.title}</h4>
              <p className="text-purple-700 leading-relaxed mb-3">{levelContent.content}</p>
              
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-purple-800">Technical Details:</span>
                  <ul className="mt-2 space-y-1">
                    {levelContent.technical_details.map((detail, index) => (
                      <li key={index} className="flex items-start text-sm text-purple-700">
                        <AlertCircle className="w-3 h-3 mt-1 mr-2 text-purple-500 flex-shrink-0" />
                        <code className="bg-purple-100 px-1 rounded text-xs mr-2">
                          {detail.split(':')[0]}:
                        </code>
                        {detail.split(':').slice(1).join(':')}
                      </li>
                    ))}
                  </ul>
                </div>
                
                {levelContent.metrics && (
                  <div>
                    <span className="text-sm font-medium text-purple-800">Performance Metrics:</span>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {Object.entries(levelContent.metrics).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-xs bg-purple-100 p-2 rounded">
                          <span className="text-purple-700">{key}:</span>
                          <span className="font-mono text-purple-800">
                            {typeof value === 'number' ? value.toFixed(3) : value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {levelContent.visual && (
              <div className="mt-4">
                {levelContent.visual}
              </div>
            )}
            
            {allowLevelChange && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentLevel('intermediate')}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Giảm độ phức tạp
                </Button>
              </div>
            )}
          </div>
        );
    }
  };
  return (
    <Card className={`${className} transition-all duration-200`}>
      <CardHeader 
        className="cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {isExpanded ? 
              <ChevronDown className="w-5 h-5 text-gray-500" /> : 
              <ChevronRight className="w-5 h-5 text-gray-500" />
            }
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          
          <div className="flex items-center space-x-2">
            {showLevelIndicator && (
              <Badge variant="outline" className={getLevelColor(currentLevel)}>
                {getLevelIcon(currentLevel)}
                <span className="ml-1">{getLevelLabel(currentLevel)}</span>
              </Badge>
            )}
            <HelpCircle className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          {allowLevelChange && (
            <div className="mb-4">
              <Tabs value={currentLevel} onValueChange={(value) => setCurrentLevel(value as LiteracyLevel)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="beginner" className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Cơ bản
                  </TabsTrigger>
                  <TabsTrigger value="intermediate" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Trung bình
                  </TabsTrigger>
                  <TabsTrigger value="expert" className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Chuyên gia
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          )}
          
          <div className="mt-4">
            {renderContent()}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default HCXAIProgressiveDisclosure;