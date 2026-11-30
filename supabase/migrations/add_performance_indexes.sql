CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON projects(display_order);
CREATE INDEX IF NOT EXISTS idx_project_gallery_project_date ON project_gallery(project_id, activity_date DESC);
CREATE INDEX IF NOT EXISTS idx_project_reports_project_date ON project_reports(project_id, published_date DESC);
