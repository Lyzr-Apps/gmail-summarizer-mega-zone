import { useState } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { MdEmail, MdRefresh, MdCheckCircle, MdError, MdInbox } from 'react-icons/md'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'
import { HiOutlineMailOpen } from 'react-icons/hi'

// Agent ID from PRD
const AGENT_ID = "6966a1071f8ceefab6313314"

// TypeScript interfaces based on actual test response schema
interface EmailItem {
  sender: string
  subject: string
  summary: string
}

interface TopicGroup {
  name: string
  emails: EmailItem[]
  count: number
}

interface EmailSummaryResult {
  topics: TopicGroup[]
  lastUpdated: string
  totalEmails: number
}

// Helper function to format timestamp
function formatTimestamp(timestamp: string): string {
  if (!timestamp) return 'Never'
  try {
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  } catch {
    return timestamp
  }
}

// Topic color mapping for visual variety
function getTopicColor(topicName: string): string {
  const colors: Record<string, string> = {
    'Work': 'bg-blue-100 text-blue-800 border-blue-200',
    'Finance': 'bg-green-100 text-green-800 border-green-200',
    'Personal': 'bg-purple-100 text-purple-800 border-purple-200',
    'Newsletters': 'bg-orange-100 text-orange-800 border-orange-200',
    'Shopping': 'bg-pink-100 text-pink-800 border-pink-200',
    'Social': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Travel': 'bg-cyan-100 text-cyan-800 border-cyan-200',
    'default': 'bg-gray-100 text-gray-800 border-gray-200'
  }
  return colors[topicName] || colors['default']
}

export default function Home() {
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [hasGenerated, setHasGenerated] = useState(false)

  const handleGenerateSummary = async () => {
    setLoading(true)
    try {
      const result = await callAIAgent(
        "Please summarize my emails from the last 24 hours",
        AGENT_ID
      )

      if (result.success) {
        setResponse(result.response)
        setHasGenerated(true)
      } else {
        setResponse(result.response)
        setHasGenerated(true)
      }
    } catch (error) {
      console.error('Error generating summary:', error)
      setResponse({
        status: 'error',
        result: { topics: [], lastUpdated: '', totalEmails: 0 },
        message: 'Failed to generate summary'
      })
      setHasGenerated(true)
    } finally {
      setLoading(false)
    }
  }

  const summaryData = response?.result as EmailSummaryResult | undefined
  const isError = response?.status === 'error'
  const hasTopics = summaryData?.topics && summaryData.topics.length > 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-blue-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 p-2 rounded-lg">
                <MdEmail className="text-white text-2xl" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Email Digest</h1>
            </div>

            {/* Connection Status Badge */}
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-700 border-blue-200 px-3 py-1"
            >
              <MdCheckCircle className="mr-1.5 text-blue-600" />
              Gmail Connected
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Action Section */}
        <Card className="mb-8 border-blue-100 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-800 mb-1">
                  Generate Your Email Summary
                </h2>
                <p className="text-sm text-gray-600">
                  Get an organized digest of your emails grouped by topic
                </p>
                {hasGenerated && summaryData?.lastUpdated && (
                  <p className="text-xs text-gray-500 mt-2">
                    Last updated: {formatTimestamp(summaryData.lastUpdated)}
                  </p>
                )}
              </div>

              <Button
                onClick={handleGenerateSummary}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 h-auto"
                size="lg"
              >
                {loading ? (
                  <>
                    <AiOutlineLoading3Quarters className="mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <MdRefresh className="mr-2 text-lg" />
                    Generate Summary
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <AiOutlineLoading3Quarters className="text-blue-500 text-5xl animate-spin mb-4" />
            <p className="text-gray-600 text-lg">Fetching and organizing your emails...</p>
            <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
          </div>
        )}

        {/* Error State */}
        {!loading && isError && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-8">
                <MdError className="text-red-500 text-6xl mb-4" />
                <h3 className="text-lg font-semibold text-red-800 mb-2">
                  Connection Error
                </h3>
                <p className="text-red-700 text-center mb-4">
                  {response?.message || 'Unable to fetch your emails. Please try again.'}
                </p>
                <Button
                  onClick={handleGenerateSummary}
                  variant="outline"
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  <MdRefresh className="mr-2" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State - No Topics */}
        {!loading && !isError && hasGenerated && !hasTopics && (
          <Card className="border-blue-100">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12">
                <HiOutlineMailOpen className="text-blue-300 text-7xl mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No Emails Found
                </h3>
                <p className="text-gray-600 text-center max-w-md">
                  Your inbox is empty or there are no new emails in the last 24 hours.
                  Try again later or check your Gmail connection.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success State - Display Topics */}
        {!loading && !isError && hasTopics && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Your Email Summary
              </h2>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                <MdInbox className="mr-1.5" />
                {summaryData?.totalEmails || 0} Total Emails
              </Badge>
            </div>

            {/* Topic Cards */}
            <ScrollArea className="h-[calc(100vh-400px)]">
              <div className="space-y-5 pr-4">
                {summaryData?.topics.map((topic, topicIndex) => (
                  <Card
                    key={topicIndex}
                    className="border-blue-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="outline"
                          className={`${getTopicColor(topic.name)} font-semibold px-3 py-1 text-sm`}
                        >
                          {topic.name}
                        </Badge>
                        <span className="text-xs text-gray-500 font-medium">
                          {topic.count} {topic.count === 1 ? 'email' : 'emails'}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {topic.emails && topic.emails.length > 0 ? (
                        <ul className="space-y-3">
                          {topic.emails.map((email, emailIndex) => (
                            <li key={emailIndex} className="group">
                              <div className="flex items-start gap-2">
                                <div className="mt-1.5 min-w-[6px]">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 group-hover:bg-blue-600 transition-colors" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-gray-700 leading-relaxed">
                                    {email.summary || email.subject}
                                  </p>
                                  {email.sender && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      From: {email.sender}
                                    </p>
                                  )}
                                </div>
                              </div>
                              {emailIndex < topic.emails.length - 1 && (
                                <Separator className="mt-3 bg-gray-100" />
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500 italic">
                          No email details available
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Initial Empty State - Before First Generation */}
        {!loading && !hasGenerated && (
          <Card className="border-blue-100">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-16">
                <div className="bg-blue-100 p-6 rounded-full mb-6">
                  <MdEmail className="text-blue-500 text-6xl" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-3">
                  Welcome to Email Digest
                </h3>
                <p className="text-gray-600 text-center max-w-lg mb-6">
                  Get a clean, organized summary of your emails grouped by topic.
                  Click the button above to generate your first digest.
                </p>
                <div className="flex flex-wrap justify-center gap-3 mt-4">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Work
                  </Badge>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Finance
                  </Badge>
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    Personal
                  </Badge>
                  <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                    Newsletters
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
