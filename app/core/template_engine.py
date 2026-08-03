from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

template_dir = Path(__file__).parent.parent / "templates"

env = Environment(
    loader=FileSystemLoader(template_dir),
    autoescape=select_autoescape(["html", "xml"])
)


def render_template(template_name: str, **context) -> str:
    """
    Render an HTML template with the provided context.
    """
    template = env.get_template(template_name)
    return template.render(**context)