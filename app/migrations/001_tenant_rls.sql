-- Row Level Security Setup for Multi-Tenant Architecture
-- This migration should be run when using PostgreSQL in production

-- Enable Row Level Security on tables
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Contact" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Deal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Demo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CallLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Activity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payout" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RetellConfig" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AIVoiceCall" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AIVoiceCallEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ZoomMeeting" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeadScore" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeadTagging" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Communication" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SmsLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EmailTracking" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkflowExecution" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CalendarEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SalesAnalytics" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CustomerFeedback" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AIPredictiveScore" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AINextBestAction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AIAnomalyDetection" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ChannelOptimization" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AIGeneratedContent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SmartMeetingSchedule" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DynamicPipelineScore" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PresentationReport" ENABLE ROW LEVEL SECURITY;

-- Create a function to get the current tenant ID from session
CREATE OR REPLACE FUNCTION current_tenant_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN NULLIF(current_setting('app.current_tenant_id', true), '')::uuid;
END;
$$;

-- Create policies for Account table
CREATE POLICY tenant_isolation_Account ON "Account"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "TenantClientAccount" 
      WHERE "TenantClientAccount"."accountId" = "Account"."id"
      AND "TenantClientAccount"."tenantId" = current_tenant_id()
    )
  );

-- Create policies for Contact table
CREATE POLICY tenant_isolation_Contact ON "Contact"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "Contact"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for Deal table
CREATE POLICY tenant_isolation_Deal ON "Deal"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "Deal"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for Demo table
CREATE POLICY tenant_isolation_Demo ON "Demo"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "Demo"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for CallLog table
CREATE POLICY tenant_isolation_CallLog ON "CallLog"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "CallLog"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for Activity table
CREATE POLICY tenant_isolation_Activity ON "Activity"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "Activity"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      WHEN "dealId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Deal" d
          JOIN "Account" a ON d."accountId" = a."id"
          WHERE d."id" = "Activity"."dealId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = a."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      ELSE true
    END
  );

-- Create policies for Payout table
-- Payouts are associated with users, so we'll allow access based on user tenant
CREATE POLICY tenant_isolation_Payout ON "Payout"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "User" u
      WHERE u."id" = "Payout"."userId"
      AND u."tenantId" = current_tenant_id()
    )
  );

-- Create policies for RetellConfig table
CREATE POLICY tenant_isolation_RetellConfig ON "RetellConfig"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "RetellConfig"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AIVoiceCall table
CREATE POLICY tenant_isolation_AIVoiceCall ON "AIVoiceCall"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "AIVoiceCall"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AIVoiceCallEvent table
CREATE POLICY tenant_isolation_AIVoiceCallEvent ON "AIVoiceCallEvent"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "AIVoiceCall" 
      WHERE "AIVoiceCall"."id" = "AIVoiceCallEvent"."callId"
      AND EXISTS (
        SELECT 1 FROM "Account" a
        WHERE a."id" = "AIVoiceCall"."accountId"
        AND EXISTS (
          SELECT 1 FROM "TenantClientAccount"
          WHERE "TenantClientAccount"."accountId" = a."id"
          AND "TenantClientAccount"."tenantId" = current_tenant_id()
        )
      )
    )
  );

-- Create policies for ZoomMeeting table
CREATE POLICY tenant_isolation_ZoomMeeting ON "ZoomMeeting"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "ZoomMeeting"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for LeadScore table
CREATE POLICY tenant_isolation_LeadScore ON "LeadScore"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "LeadScore"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for LeadTagging table
CREATE POLICY tenant_isolation_LeadTagging ON "LeadTagging"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "LeadTagging"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for Communication table
CREATE POLICY tenant_isolation_Communication ON "Communication"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "Communication"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for SmsLog table
CREATE POLICY tenant_isolation_SmsLog ON "SmsLog"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "SmsLog"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for EmailTracking table
CREATE POLICY tenant_isolation_EmailTracking ON "EmailTracking"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Communication" c
      WHERE c."id" = "EmailTracking"."communicationId"
      AND EXISTS (
        SELECT 1 FROM "Account" a
        WHERE a."id" = c."accountId"
        AND EXISTS (
          SELECT 1 FROM "TenantClientAccount"
          WHERE "TenantClientAccount"."accountId" = a."id"
          AND "TenantClientAccount"."tenantId" = current_tenant_id()
        )
      )
    )
  );

-- Create policies for WorkflowExecution table
CREATE POLICY tenant_isolation_WorkflowExecution ON "WorkflowExecution"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "WorkflowExecution"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      WHEN "contactId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Contact" co
          JOIN "Account" a ON co."accountId" = a."id"
          WHERE co."id" = "WorkflowExecution"."contactId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = a."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      ELSE true
    END
  );

-- Create policies for CalendarEvent table
CREATE POLICY tenant_isolation_CalendarEvent ON "CalendarEvent"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "CalendarEvent"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      WHEN "userId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "User" u
          WHERE u."id" = "CalendarEvent"."userId"
          AND u."tenantId" = current_tenant_id()
        )
      ELSE true
    END
  );

-- Create policies for SalesAnalytics table
CREATE POLICY tenant_isolation_SalesAnalytics ON "SalesAnalytics"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "SalesAnalytics"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      WHEN "userId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "User" u
          WHERE u."id" = "SalesAnalytics"."userId"
          AND u."tenantId" = current_tenant_id()
        )
      ELSE true
    END
  );

-- Create policies for Review table
CREATE POLICY tenant_isolation_Review ON "Review"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "Review"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      ELSE true
    END
  );

-- Create policies for CustomerFeedback table
CREATE POLICY tenant_isolation_CustomerFeedback ON "CustomerFeedback"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "CustomerFeedback"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AIPredictiveScore table
CREATE POLICY tenant_isolation_AIPredictiveScore ON "AIPredictiveScore"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "AIPredictiveScore"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AINextBestAction table
CREATE POLICY tenant_isolation_AINextBestAction ON "AINextBestAction"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "AINextBestAction"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AIAnomalyDetection table
-- This table is system-wide, so we'll apply a different approach
-- For now, we'll allow access based on tenant settings

-- Create policies for ChannelOptimization table
CREATE POLICY tenant_isolation_ChannelOptimization ON "ChannelOptimization"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "ChannelOptimization"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for AIGeneratedContent table
CREATE POLICY tenant_isolation_AIGeneratedContent ON "AIGeneratedContent"
  FOR ALL TO authenticated
  USING (
    CASE 
      WHEN "accountId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "Account" 
          WHERE "Account"."id" = "AIGeneratedContent"."accountId"
          AND EXISTS (
            SELECT 1 FROM "TenantClientAccount"
            WHERE "TenantClientAccount"."accountId" = "Account"."id"
            AND "TenantClientAccount"."tenantId" = current_tenant_id()
          )
        )
      WHEN "userId" IS NOT NULL THEN
        EXISTS (
          SELECT 1 FROM "User" u
          WHERE u."id" = "AIGeneratedContent"."userId"
          AND u."tenantId" = current_tenant_id()
        )
      ELSE true
    END
  );

-- Create policies for SmartMeetingSchedule table
CREATE POLICY tenant_isolation_SmartMeetingSchedule ON "SmartMeetingSchedule"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Account" 
      WHERE "Account"."id" = "SmartMeetingSchedule"."accountId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = "Account"."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for DynamicPipelineScore table
CREATE POLICY tenant_isolation_DynamicPipelineScore ON "DynamicPipelineScore"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Deal" d
      JOIN "Account" a ON d."accountId" = a."id"
      WHERE d."id" = "DynamicPipelineScore"."dealId"
      AND EXISTS (
        SELECT 1 FROM "TenantClientAccount"
        WHERE "TenantClientAccount"."accountId" = a."id"
        AND "TenantClientAccount"."tenantId" = current_tenant_id()
      )
    )
  );

-- Create policies for PresentationReport table
CREATE POLICY tenant_isolation_PresentationReport ON "PresentationReport"
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "User" u
      WHERE u."id" = "PresentationReport"."userId"
      AND u."tenantId" = current_tenant_id()
    )
  );

-- Create a function to set the current tenant ID in the session
CREATE OR REPLACE FUNCTION set_current_tenant(tenant_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM set_config('app.current_tenant_id', tenant_id::text, true);
END;
$$;

-- Create a function to clear the current tenant ID from the session
CREATE OR REPLACE FUNCTION clear_current_tenant()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM set_config('app.current_tenant_id', NULL, true);
END;
$$;