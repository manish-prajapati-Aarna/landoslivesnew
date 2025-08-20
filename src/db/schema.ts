// src/db/schema.ts
// import { integer } from 'drizzle-orm/gel-core';
import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  serial,
  text,
  tinyint,
  date,
  decimal,
  datetime,
  mysqlEnum,
  longtext,
  boolean,
} from 'drizzle-orm/mysql-core';

// Users Table
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  mobile: int("mobile").notNull(),
  address: text("address"), // If you have this, include it
  createdAt: timestamp("created_at").defaultNow(),
  //  fbPageId: varchar("fb_page_id", { length: 255 }),
  // fbAccessToken: text("fb_access_token"),
});

// Admins Table
export const admins = mysqlTable("admins", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }),
  password: varchar("password", { length: 255 }),
  mobile: varchar("mobile", { length: 20 }), // ✅ Add this line
  createdAt: timestamp("created_at").defaultNow(),
});

// Countries Table
export const countries = mysqlTable("countries", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  sortname: varchar("sortname", { length: 100 }).notNull(),
});

// States Table
export const states = mysqlTable("states", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  countryId: int("country_id").notNull(),
});

// Cities Table
export const cities = mysqlTable("cities", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  stateId: int("state_id").notNull(),
});

export const properties = mysqlTable('properties', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: int('price').notNull(),
  type: varchar('type', { length: 100 }).notNull(),
  country: varchar('country', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  address: varchar('address', { length: 255 }).notNull(),
  bedrooms: int('bedrooms').notNull(),
  bathrooms: int('bathrooms').notNull(),
  image: varchar('image', { length: 255 }).notNull(),
});


export const leads = mysqlTable("leads", {
  id: serial("id").primaryKey(),
  user_id: int("user_id"),
  first_name: varchar("first_name", { length: 100 }),
  last_name: varchar("last_name", { length: 100 }),
  street_address: varchar("street_address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zip_code: varchar("zip_code", { length: 20 }),
  mailing_street_address: varchar("mailing_street_address", { length: 255 }),
  mailing_city: varchar("mailing_city", { length: 100 }),
  mailing_state: varchar("mailing_state", { length: 50 }),
  phone1: varchar("phone1", { length: 20 }),
  phone1_type: varchar("phone1_type", { length: 50 }),
  phone2: varchar("phone2", { length: 20 }),
  phone2_type: varchar("phone2_type", { length: 50 }),
  phone3: varchar("phone3", { length: 20 }),
  phone3_type: varchar("phone3_type", { length: 50 }),
  phone4: varchar("phone4", { length: 20 }),
  phone4_type: varchar("phone4_type", { length: 50 }),
  phone5: varchar("phone5", { length: 20 }),
  phone5_type: varchar("phone5_type", { length: 50 }),
  email1: varchar("email1", { length: 100 }),
  email2: varchar("email2", { length: 100 }),
  email3: varchar("email3", { length: 100 }),
  email4: varchar("email4", { length: 100 }),
  email5: varchar("email5", { length: 100 }),
  social_network1: varchar("social_network1", { length: 50 }),
  social_handle1: varchar("social_handle1", { length: 100 }),
  social_network2: varchar("social_network2", { length: 50 }),
  social_handle2: varchar("social_handle2", { length: 100 }),
  apn: varchar("apn", { length: 50 }),
  vacant: tinyint("vacant"),
  absentee: tinyint("absentee"),
  occupancy: varchar("occupancy", { length: 50 }),
  ownership_type: varchar("ownership_type", { length: 50 }),
  formatted_apn: varchar("formatted_apn", { length: 50 }),
  census_tract: varchar("census_tract", { length: 50 }),
  subdivision: varchar("subdivision", { length: 100 }),
  tract_number: varchar("tract_number", { length: 50 }),
  company_flag: tinyint("company_flag"),
  owner_type: varchar("owner_type", { length: 50 }),
  primary_owner_first: varchar("primary_owner_first", { length: 100 }),
  primary_owner_middle: varchar("primary_owner_middle", { length: 100 }),
  primary_owner_last: varchar("primary_owner_last", { length: 100 }),
  secondary_owner_first: varchar("secondary_owner_first", { length: 100 }),
  secondary_owner_middle: varchar("secondary_owner_middle", { length: 100 }),
  secondary_owner_last: varchar("secondary_owner_last", { length: 100 }),
  assessor_last_sale_date: date("assessor_last_sale_date"),
  assessor_last_sale_amount: decimal("assessor_last_sale_amount", { precision: 15, scale: 2 }),
  assessor_prior_sale_date: date("assessor_prior_sale_date"),
  assessor_prior_sale_amount: decimal("assessor_prior_sale_amount", { precision: 15, scale: 2 }),
  area_building: varchar("area_building", { length: 100 }),
  living_sqft: int("living_sqft"),
  area_lot_acres: decimal("area_lot_acres", { precision: 10, scale: 4 }),
  area_lot_sf: int("area_lot_sf"),
  parking_garage: varchar("parking_garage", { length: 50 }),
  pool: tinyint("pool"),
  bath_count: decimal("bath_count", { precision: 4, scale: 1 }),
  bedrooms_count: int("bedrooms_count"),
  stories_count: int("stories_count"),
  energy: varchar("energy", { length: 50 }),
  fuel: varchar("fuel", { length: 50 }),
  score: int("score").default(0),
  estimated_value: decimal("estimated_value", { precision: 15, scale: 2 }),
  estimated_min_value: decimal("estimated_min_value", { precision: 15, scale: 2 }),
  estimated_max_value: decimal("estimated_max_value", { precision: 15, scale: 2 }),
  leadtype: int("leadtype"),
  markettype: text("markettype"),
  status: mysqlEnum("status", ["active", "pending", "hold", "process", "customer"]).default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  service: varchar("service", { length: 100 }),
});

export const leadtype = mysqlTable("leadtype", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }),
  created_at: datetime("created_at"), // 👈 matches DB column name
  status: int("status"),
  user_id: int("user_id"),
});


export const tempLeads = mysqlTable("temp_leads", {
  id: serial("id").primaryKey(),
  user_id: int("user_id"),
  first_name: varchar("first_name", { length: 100 }),
  last_name: varchar("last_name", { length: 100 }),
  street_address: varchar("street_address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zip_code: varchar("zip_code", { length: 20 }),
  mailing_street_address: varchar("mailing_street_address", { length: 255 }),
  mailing_city: varchar("mailing_city", { length: 100 }),
  mailing_state: varchar("mailing_state", { length: 50 }),
  phone1: varchar("phone1", { length: 20 }),
  phone1_type: varchar("phone1_type", { length: 50 }),
  phone2: varchar("phone2", { length: 20 }),
  phone2_type: varchar("phone2_type", { length: 50 }),
  phone3: varchar("phone3", { length: 20 }),
  phone3_type: varchar("phone3_type", { length: 50 }),
  phone4: varchar("phone4", { length: 20 }),
  phone4_type: varchar("phone4_type", { length: 50 }),
  phone5: varchar("phone5", { length: 20 }),
  phone5_type: varchar("phone5_type", { length: 50 }),
  email1: varchar("email1", { length: 100 }),
  email2: varchar("email2", { length: 100 }),
  email3: varchar("email3", { length: 100 }),
  email4: varchar("email4", { length: 100 }),
  email5: varchar("email5", { length: 100 }),
  social_network1: varchar("social_network1", { length: 50 }),
  social_handle1: varchar("social_handle1", { length: 100 }),
  social_network2: varchar("social_network2", { length: 50 }),
  social_handle2: varchar("social_handle2", { length: 100 }),
  apn: varchar("apn", { length: 50 }),
  vacant: tinyint("vacant"),
  absentee: tinyint("absentee"),
  occupancy: varchar("occupancy", { length: 50 }),
  ownership_type: varchar("ownership_type", { length: 50 }),
  formatted_apn: varchar("formatted_apn", { length: 50 }),
  census_tract: varchar("census_tract", { length: 50 }),
  subdivision: varchar("subdivision", { length: 100 }),
  tract_number: varchar("tract_number", { length: 50 }),
  company_flag: tinyint("company_flag"),
  owner_type: varchar("owner_type", { length: 50 }),
  primary_owner_first: varchar("primary_owner_first", { length: 100 }),
  primary_owner_middle: varchar("primary_owner_middle", { length: 100 }),
  primary_owner_last: varchar("primary_owner_last", { length: 100 }),
  secondary_owner_first: varchar("secondary_owner_first", { length: 100 }),
  secondary_owner_middle: varchar("secondary_owner_middle", { length: 100 }),
  secondary_owner_last: varchar("secondary_owner_last", { length: 100 }),
  assessor_last_sale_date: date("assessor_last_sale_date"),
  assessor_last_sale_amount: decimal("assessor_last_sale_amount", { precision: 15, scale: 2 }),
  assessor_prior_sale_date: date("assessor_prior_sale_date"),
  assessor_prior_sale_amount: decimal("assessor_prior_sale_amount", { precision: 15, scale: 2 }),
  area_building: varchar("area_building", { length: 100 }),
  living_sqft: int("living_sqft"),
  area_lot_acres: decimal("area_lot_acres", { precision: 10, scale: 4 }),
  area_lot_sf: int("area_lot_sf"),
  parking_garage: varchar("parking_garage", { length: 50 }),
  pool: tinyint("pool"),
  bath_count: decimal("bath_count", { precision: 4, scale: 1 }),
  bedrooms_count: int("bedrooms_count"),
  stories_count: int("stories_count"),
  energy: varchar("energy", { length: 50 }),
  fuel: varchar("fuel", { length: 50 }),
  status: mysqlEnum("status", ["active", "pending", "hold", "process", "customer"]).notNull().default("pending"),
  estimated_value: decimal("estimated_value", { precision: 15, scale: 2 }),
  estimated_min_value: decimal("estimated_min_value", { precision: 15, scale: 2 }),
  estimated_max_value: decimal("estimated_max_value", { precision: 15, scale: 2 })
});

export const fb_pages = mysqlTable("fb_pages", {
  id: int("id").primaryKey().autoincrement(),
  user_id: int("user_id").notNull().references(() => users.id),
  page_id: varchar("page_id", { length: 100 }).notNull(),
  page_name: varchar("page_name", { length: 255 }).notNull(),
  form_id: varchar("form_id", { length: 100 }).notNull(),
  access_token: text("access_token").notNull(),
});

export const leadsfb = mysqlTable("leads", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  name: varchar("name", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const facebookPages = mysqlTable("facebook_pages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),        // reference to user
  pageId: varchar("page_id", { length: 255 }).unique(), // Facebook Page ID
  accessToken: varchar("access_token", { length: 512 }), // FB Page Access Token
});

export const tempLeadsnew = mysqlTable('templeadsnew', {
  id: serial('id').primaryKey(),
  user_id: int('user_id').notNull(),
  datasetId: int('dataset_id'),
  name: varchar('name', { length: 255 }),
 email: varchar("email", { length: 255 }), 
  phone: varchar('phone', { length: 20 }),
  property_address: varchar('property_address', { length: 255 }),
  zip: varchar('zip', { length: 10 }),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 50 }),
  zoning: varchar('zoning', { length: 100 }),
  tags: varchar('tags', { length: 255 }),
  tag: varchar('tag', { length: 255 }),
  leadReply: varchar('lead_reply', { length: 255 }),
  sequence: int('sequence'),
  status: varchar('status', { length: 50 }),
  uploaded_at: timestamp('uploaded_at').defaultNow(),
  quality: varchar('quality', { length: 50 }),     // e.g., New Lead, Starred, Hot Lead
  strategy: varchar('strategy', { length: 100 }),  // e.g., Wholesale Deal, Subdivide, Buy & Flip
  size: varchar('size', { length: 50 }),           // e.g., <1 Acre, 1-5 Acres, 5+ Acres
  location_tag: varchar('location_tag', { length: 100 }),
  created_at: timestamp('created_at').defaultNow(),  
});

// db/schema.ts
export const datasets = mysqlTable('datasets', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }),
  user_id: int('user_id').notNull(),
  total_leads: int('total_leads').notNull(), // ✅ Added column

  created_at: timestamp('created_at').defaultNow(),
});

export const datasetLeads = mysqlTable('dataset_leads', {
  id: serial('id').primaryKey(),
  dataset_id: int('dataset_id').notNull(),
  lead_id: int('lead_id').notNull(),
});

export const campaignMaster = mysqlTable('campaign_master', {
  id: serial('id').primaryKey(),
  user_id: int('user_id').notNull(),
  dataset_id: int('dataset_id').notNull(),
  campaign_name: varchar('campaign_name', { length: 255 }).notNull(),
  created_at: timestamp('created_at').defaultNow(),
  // start_date: date('start_date').notNull(),
  // end_date: date('end_date').notNull(),
  // followup_days: int('followup_days').default(0),
  status: mysqlEnum('status', ['active', 'paused', 'completed']).default('active'),
  is_deleted: int('is_deleted').default(1).notNull(), // ✅ added column
  sequence: longtext("sequence").notNull(),

});
export const campaignList = mysqlTable('campaign_list', {
  id: serial('id').primaryKey(),
  user_id: int('user_id').notNull(),
  campaign_id: int('campaign_id').notNull(), // references campaign_master
  created_at: timestamp('created_at').defaultNow(),
});

export const campaignMessage = mysqlTable('campaign_message', {
  id: serial('id').primaryKey(),
  user_id: int('user_id').notNull(),
  campaign_list_id: int('campaign_list_id').notNull(),
  templeadsnew_id: int('templeadsnew_id').notNull(), // replaced campaign_master_id
    dataset_id: int('dataset_id').notNull(),
  message: text('message').notNull(),
  reply: text('reply'),
  m_no: text('m_no'),
  reply_id: int('reply_id'),
  step: int('step'),
  type: mysqlEnum('type', ['EMAIL', 'SMS']).default('SMS'),
  created_at: timestamp('created_at').defaultNow(),
  seen: boolean('seen').default(false),

});

export const sequenceLead = mysqlTable('sequence_lead', {
  id: serial('id').primaryKey(),
  sequence_id: int('sequence_id').notNull(),
  user_id: int('user_id').notNull(),
  lead_id: int('lead_id').notNull(),
  created_at: timestamp('created_at').defaultNow(),
});
export const sequences = mysqlTable('sequences', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  created_at: timestamp('created_at').defaultNow(),
});