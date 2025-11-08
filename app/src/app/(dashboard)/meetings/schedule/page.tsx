// src/app/(dashboard)/meetings/schedule/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Clock, Users, Settings, Video } from 'lucide-react';
import { toast } from 'sonner';

interface MeetingAttendee {
  name: string;
  email: string;
}

export default function ScheduleMeetingPage() {
  const [step, setStep] = useState(1); // 1: Details, 2: Attendees, 3: Confirm
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState(30);
  const [description, setDescription] = useState('');
  const [attendees, setAttendees] = useState<MeetingAttendee[]>([
    { name: '', email: '' }
  ]);
  const [provider, setProvider] = useState('ZOOM');
  const [autoRecord, setAutoRecord] = useState(false);
  const [waitingRoom, setWaitingRoom] = useState(false);
  const [muteParticipants, setMuteParticipants] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [meetingUrl, setMeetingUrl] = useState('');

  const addAttendee = () => {
    setAttendees([...attendees, { name: '', email: '' }]);
  };

  const updateAttendee = (index: number, field: keyof MeetingAttendee, value: string) => {
    const newAttendees = [...attendees];
    newAttendees[index] = { ...newAttendees[index], [field]: value };
    setAttendees(newAttendees);
  };

  const removeAttendee = (index: number) => {
    if (attendees.length > 1) {
      const newAttendees = [...attendees];
      newAttendees.splice(index, 1);
      setAttendees(newAttendees);
    }
  };

  const handleSchedule = async () => {
    setIsLoading(true);
    
    try {
      // In a real implementation, this would call the API to schedule the meeting
      // For now, we'll simulate the API call
      
      // Validate required fields
      if (!topic || !date) {
        toast.error('Please fill in all required fields');
        setIsLoading(false);
        return;
      }
      
      // Validate attendees
      const validAttendees = attendees.filter(a => a.email);
      if (validAttendees.length === 0) {
        toast.error('Please add at least one attendee');
        setIsLoading(false);
        return;
      }
      
      // Simulate API call
      setTimeout(() => {
        setMeetingUrl(`https://zoom.us/j/123456789?pwd=abc123`);
        setStep(3); // Move to confirmation step
        toast.success('Meeting scheduled successfully!');
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      toast.error('Failed to schedule meeting');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Video className="h-8 w-8 text-blue-500" />
            Schedule Meeting
          </h1>
          <p className="text-muted-foreground">Create and schedule new meetings</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-muted-foreground'}`}>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-2 ${step >= 1 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100'}`}>
            1
          </div>
          <span>Details</span>
        </div>
        <div className="h-px w-16 bg-gray-200"></div>
        <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-muted-foreground'}`}>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-2 ${step >= 2 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100'}`}>
            2
          </div>
          <span>Attendees</span>
        </div>
        <div className="h-px w-16 bg-gray-200"></div>
        <div className={`flex items-center ${step >= 3 ? 'text-blue-600' : 'text-muted-foreground'}`}>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-2 ${step >= 3 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100'}`}>
            3
          </div>
          <span>Confirm</span>
        </div>
      </div>

      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {step === 1 && <Settings className="h-5 w-5" />}
            {step === 2 && <Users className="h-5 w-5" />}
            {step === 3 && <Video className="h-5 w-5" />}
            {step === 1 && 'Meeting Details'}
            {step === 2 && 'Meeting Attendees'}
            {step === 3 && 'Meeting Scheduled!'}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'Set the basic details for your meeting'}
            {step === 2 && 'Add the people who will attend your meeting'}
            {step === 3 && 'Your meeting has been scheduled successfully'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="topic">Meeting Topic *</Label>
                <Input
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter meeting topic"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div>
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Select value={duration.toString()} onValueChange={(value) => setDuration(Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">60 minutes</SelectItem>
                      <SelectItem value="90">90 minutes</SelectItem>
                      <SelectItem value="120">120 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Provider</Label>
                  <Select value={provider} onValueChange={setProvider}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ZOOM">Zoom</SelectItem>
                      <SelectItem value="GOOGLE_MEET">Google Meet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description for your meeting..."
                />
              </div>
              
              <div className="pt-4">
                <h3 className="font-medium mb-3">Meeting Options</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="auto-record">Auto Record Meeting</Label>
                      <p className="text-xs text-muted-foreground">Record the meeting automatically</p>
                    </div>
                    <Switch
                      id="auto-record"
                      checked={autoRecord}
                      onCheckedChange={setAutoRecord}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="waiting-room">Waiting Room</Label>
                      <p className="text-xs text-muted-foreground">Attendees wait until you admit them</p>
                    </div>
                    <Switch
                      id="waiting-room"
                      checked={waitingRoom}
                      onCheckedChange={setWaitingRoom}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="mute-participants">Mute Participants</Label>
                      <p className="text-xs text-muted-foreground">Mute participants upon entry</p>
                    </div>
                    <Switch
                      id="mute-participants"
                      checked={muteParticipants}
                      onCheckedChange={setMuteParticipants}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Meeting Attendees</h3>
                <p className="text-sm text-muted-foreground mb-4">Add the people who will attend your meeting</p>
                
                {attendees.map((attendee, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <Input
                      value={attendee.name}
                      onChange={(e) => updateAttendee(index, 'name', e.target.value)}
                      placeholder="Name (optional)"
                    />
                    <div className="flex gap-2">
                      <Input
                        value={attendee.email}
                        onChange={(e) => updateAttendee(index, 'email', e.target.value)}
                        placeholder="Email *"
                      />
                      {attendees.length > 1 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeAttendee(index)}
                          className="h-9"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                
                <Button variant="outline" onClick={addAttendee} className="w-full">
                  + Add Another Attendee
                </Button>
              </div>
            </div>
          )}
          
          {step === 3 && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              
              <h3 className="text-xl font-semibold mb-2">Meeting Scheduled Successfully!</h3>
              <p className="text-muted-foreground mb-6">
                Your meeting has been scheduled for {date ? format(date, 'PPP') : ''} at {time}
              </p>
              
              <div className="bg-muted p-4 rounded-lg mb-6">
                <p className="font-medium mb-2">Meeting Link:</p>
                <div className="flex items-center justify-between">
                  <p className="text-sm break-all">{meetingUrl}</p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(meetingUrl)}
                  >
                    Copy
                  </Button>
                </div>
              </div>
              
              <div className="flex justify-center gap-3">
                <Button onClick={() => setStep(1)}>Schedule Another Meeting</Button>
                <Button variant="outline">View Meeting</Button>
              </div>
            </div>
          )}
          
          <div className="flex justify-between pt-6">
            {step > 1 && step < 3 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            
            {step < 3 && (
              <Button 
                className="ml-auto" 
                onClick={() => {
                  if (step < 3) setStep(step + 1);
                }}
                disabled={step === 2 && attendees.filter(a => a.email).length === 0}
              >
                Continue
              </Button>
            )}
            
            {step === 1 && (
              <Button 
                className="ml-auto" 
                onClick={handleSchedule}
                disabled={isLoading || !topic || !date}
              >
                {isLoading ? 'Scheduling...' : 'Schedule Meeting'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}