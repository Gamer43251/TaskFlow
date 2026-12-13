
data "aws_subnet" "selected" {
  id = data.aws_subnets.default.ids[0]
}

resource "aws_instance" "taskflow" {
  ami                    = data.aws_ami.amazon_linux.id
  instance_type          = var.instance_type
  subnet_id              = data.aws_subnets.default.ids[0]
  vpc_security_group_ids = [aws_security_group.taskflow.id]

  iam_instance_profile = "LabInstanceProfile"

  associate_public_ip_address = true

  root_block_device {
    volume_size           = 8
    volume_type           = "gp3"
    delete_on_termination = true
  }

  user_data = <<-EOF
    #!/bin/bash
    set -eux

    dnf update -y
    dnf install -y docker xfsprogs amazon-ssm-agent

    systemctl enable --now docker
    systemctl enable --now amazon-ssm-agent

    mkdir -p /usr/local/lib/docker/cli-plugins

    curl -SL \
      https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64 \
      -o /usr/local/lib/docker/cli-plugins/docker-compose

    chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

    docker compose version

    mkdir -p /opt/taskflow
    mkdir -p /mnt/taskflow-data

    DEVICE="/dev/disk/by-id/nvme-Amazon_Elastic_Block_Store_${replace(aws_ebs_volume.data.id, "-", "")}"

    for i in {1..60}; do
      if [ -e "$DEVICE" ]; then
        break
      fi
      sleep 5
    done

    if [ ! -e "$DEVICE" ]; then
      echo "TaskFlow EBS volume was not found" >&2
      exit 1
    fi

    if ! blkid "$DEVICE"; then
      mkfs -t xfs "$DEVICE"
    fi

    UUID=$(blkid -s UUID -o value "$DEVICE")

    grep -q "$UUID" /etc/fstab || \
      echo "UUID=$UUID /mnt/taskflow-data xfs defaults,nofail 0 2" >> /etc/fstab

    mount -a
    chown ec2-user:ec2-user /mnt/taskflow-data
  EOF

  tags = {
    Name        = "taskflow-app"
    Project     = "TaskFlow"
    Environment = "College"
  }

  depends_on = [
    terraform_data.budget_ack,
    aws_ebs_volume.data
  ]
}

resource "aws_volume_attachment" "data" {
  device_name = "/dev/sdf"
  volume_id   = aws_ebs_volume.data.id
  instance_id = aws_instance.taskflow.id

  force_detach = false
}

resource "aws_eip" "taskflow" {
  domain = "vpc"

  tags = {
    Name    = "taskflow-api-ip"
    Project = "TaskFlow"
  }
}

resource "aws_eip_association" "taskflow" {
  instance_id   = aws_instance.taskflow.id
  allocation_id = aws_eip.taskflow.id
}
