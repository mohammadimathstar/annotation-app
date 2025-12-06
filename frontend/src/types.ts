export interface BaseEntity {
  id: string;
  name: string;
  description?: string;
  text_span: string;
  context_sentence?: string;
  entity_type: string;
}

export interface Person extends BaseEntity {
  entity_type: 'person';
  inferred_full_name: string;
  nationality?: string;
  occupation?: string[];
  gender?: string;
}

export interface Organization extends BaseEntity {
  entity_type: 'organization';
  official_name: string;
  org_type?: string;
  location?: string;
}

export interface Location extends BaseEntity {
  entity_type: 'location';
  location_type?: string;
  country?: string;
}

export interface Publication extends BaseEntity {
  entity_type: 'publication';
  title: string;
  date_time?: string;
  publisher?: string;
  type?: string;
}

export interface Event extends BaseEntity {
  entity_type: 'event';
  start_date?: string;
  end_date?: string;
  location?: string;
  participants?: string[];
  event_type?: string;
}

export interface Artifact extends BaseEntity {
  entity_type: 'artifact';
  artifact_type?: string;
  creation_date?: string;
}

export type Entity = Person | Organization | Location | Publication | Event | Artifact;

export interface Relation {
  source_id: string;
  target_id: string;
  relation_type: string;
  certainty?: number;
}

export interface BulletinExtraction {
  transcript: string;
  bulletin_topic: string;
  bulletin_summary: string;
  people: Person[];
  organizations: Organization[];
  locations: Location[];
  publications: Publication[];
  events: Event[];
  artifacts: Artifact[];
  relations: Relation[];
  confidence?: number;
  ocr_text?: string;
}

export interface BulletinSummary {
  index: number;
  topic: string;
  summary: string;
  confidence?: number;
}
