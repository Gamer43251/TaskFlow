
resource "aws_security_group" "taskflow" {
  name        = "taskflow-api"
  description = "Network access for the TaskFlow API"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "Public access to the TaskFlow API"
    from_port   = 8000
    to_port     = 8000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Allow outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "taskflow-api"
    Project     = "TaskFlow"
    Environment = "College"
  }
}
