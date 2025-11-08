'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Settings, Users, DollarSign, Link, Save, Plus, Trash2 } from 'lucide-react'

interface CommissionPlan {
  demoBooked: number
  demoAttended: number
  starterPlan: number
  proPlan: number
  elitePlan: number
}

interface QuickLink {
  id: string
  name: string
  url: string
  category: string
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('users')
  const [commissionPlan, setCommissionPlan] = useState<CommissionPlan>({
    demoBooked: 35,
    demoAttended: 25,
    starterPlan: 150,
    proPlan: 200,
    elitePlan: 250
  })
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([
    { id: '1', name: 'Retell Dashboard', url: 'https://retellai.com/dashboard', category: 'AI' },
    { id: '2', name: 'Google Drive', url: 'https://drive.google.com', category: 'Storage' },
    { id: '3', name: 'Calendly', url: 'https://calendly.com', category: 'Scheduling' },
    { id: '4', name: 'GoHighLevel', url: 'https://gohighlevel.com', category: 'CRM' }
  ])

  const tabs = [
    { id: 'users', name: 'Users', icon: Users },
    { id: 'commission', name: 'Commission Plan', icon: DollarSign },
    { id: 'retell-agents', name: 'Retell Agents', icon: Settings },
    { id: 'links', name: 'Quick Links', icon: Link },
    { id: 'integrations', name: 'Integrations', icon: Settings }
  ]

  const handleCommissionSave = () => {
    // Save commission plan logic here
    console.log('Saving commission plan:', commissionPlan)
  }

  const addQuickLink = () => {
    const newLink: QuickLink = {
      id: Date.now().toString(),
      name: 'New Link',
      url: 'https://example.com',
      category: 'General'
    }
    setQuickLinks([...quickLinks, newLink])
  }

  const removeQuickLink = (id: string) => {
    setQuickLinks(quickLinks.filter(link => link.id !== id))
  }

  const updateQuickLink = (id: string, field: keyof QuickLink, value: string) => {
    setQuickLinks(quickLinks.map(link => 
      link.id === id ? { ...link, [field]: value } : link
    ))
  }

  const handleRetellAgentsClick = () => {
    // Navigate to retell agents page
    window.location.href = '/settings/retell'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Settings</h1>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => tab.id === 'retell-agents' ? handleRetellAgentsClick() : setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Admin User</h4>
                    <p className="text-sm text-muted-foreground">admin@forsythe.com</p>
                  </div>
                  <Badge variant="secondary">ADMIN</Badge>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Demo Setter</h4>
                    <p className="text-sm text-muted-foreground">setter@forsythe.com</p>
                  </div>
                  <Badge variant="outline">SETTER</Badge>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Demo Closer</h4>
                    <p className="text-sm text-muted-foreground">closer@forsythe.com</p>
                  </div>
                  <Badge variant="outline">CLOSER</Badge>
                </div>
              </div>
              
              <Button className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'commission' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Commission Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Demo Booked Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.demoBooked}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          demoBooked: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Demo Attended Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.demoAttended}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          demoAttended: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Starter Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.starterPlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          starterPlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Pro Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.proPlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          proPlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Elite Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.elitePlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          elitePlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <Button onClick={handleCommissionSave} className="mt-6">
                <Save className="h-4 w-4 mr-2" />
                Save Commission Plan
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'links' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {quickLinks.map((link) => (
                  <div key={link.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <Input
                        value={link.name}
                        onChange={(e) => updateQuickLink(link.id, 'name', e.target.value)}
                        placeholder="Link Name"
                      />
                      <Input
                        value={link.url}
                        onChange={(e) => updateQuickLink(link.id, 'url', e.target.value)}
                        placeholder="URL"
                      />
                      <Input
                        value={link.category}
                        onChange={(e) => updateQuickLink(link.id, 'category', e.target.value)}
                        placeholder="Category"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeQuickLink(link.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                
                <Button onClick={addQuickLink} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Quick Link
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Retell AI</h4>
                    <p className="text-sm text-muted-foreground">AI phone system integration</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Twilio</h4>
                    <p className="text-sm text-muted-foreground">Phone system provider</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">GoHighLevel</h4>
                    <p className="text-sm text-muted-foreground">CRM integration</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
