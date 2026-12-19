# Running Orbeon Forms with Docker

## Availability

- \[SINCE [Orbeon Forms 2023.1.3](../release-notes/orbeon-forms-2023.1.3.md), [2024.1](../release-notes/orbeon-forms-2024.1.md)\]
- This is an [Orbeon Forms PE](https://www.orbeon.com/download) feature.

## Docker images

Multiple Docker images are available from the [Orbeon repository on Docker Hub](https://hub.docker.com/u/orbeon):

- [`orbeon/orbeon-forms`](https://hub.docker.com/r/orbeon/orbeon-forms): the Orbeon Forms application running on Tomcat or WildFly
- [`orbeon/postgres`](https://hub.docker.com/r/orbeon/postgres): a PostgreSQL database prepopulated with the Orbeon Forms database schema

The `orbeon/orbeon-forms` image can be run as a standalone container, as it contains an SQLite database with demo forms. This is intended for evaluation purposes only, and you will probably want to use another database in production. For this, you can use the `orbeon/postgres` image, which contains a PostgreSQL database prepopulated with the Orbeon Forms database schema. See the [Docker Compose configuration](#docker-compose-configuration) below for an example of how to run Orbeon Forms with PostgreSQL.

To install Orbeon Forms on Microsoft Azure, see [Azure](azure.md).

## Evaluation mode

To create a container from the `orbeon/orbeon-forms` image, with the embedded SQLite database, run the following `docker` command:

```bash
docker create \
    --name orbeon-forms-with-sqlite \
    -p 8080:8080 \
    -v ~/.orbeon/license.xml:/usr/local/tomcat/webapps/orbeon/WEB-INF/resources/config/license.xml \
    orbeon/orbeon-forms:2025.1.3.2-pe
```

Make sure to replace `~/.orbeon/license.xml` with the path to your license file and to use another port if `8080` is already in use on your machine.

To start the container:

```bash
docker start -a orbeon-forms-with-sqlite
```

You can then access Orbeon Forms using the following URL: [http://localhost:8080/orbeon](http://localhost:8080/orbeon).

While using SQLite, keep in mind that all modifications to the form definitions and data will be stored in the container's filesystem and will be lost if the container is deleted. The file storing the SQLite database is located at `/usr/local/tomcat/webapps/orbeon/WEB-INF/orbeon-demo.sqlite` inside the container.

### Storing SQLite data outside the container

To persist the data outside the container, you can copy the `orbeon-demo.sqlite` file to the host and mount it inside the container while creating the container from the image, by adding the following argument:

```bash
-v /path/to/orbeon-demo.sqlite:/usr/local/tomcat/webapps/orbeon/WEB-INF/orbeon-demo.sqlite
```

This is not recommended for production use.

This involves creating a first container just to extract the `orbeon-demo.sqlite` file, then creating a second container with the mounted file. Alternatively, you can also extract the `orbeon-demo.sqlite` file from the [Orbeon Forms WAR file](https://www.orbeon.com/download).

## Docker Compose configuration

The following `docker-compose.yml` file can be used to start Orbeon Forms with a PostgreSQL database:

```yaml
services:
  orbeon-forms:
    image: orbeon/orbeon-forms:2025.1.3.2-pe
    ports:
      - ${ORBEON_TOMCAT_PORT:-8080}:8080
    volumes:
      - ${ORBEON_PROPERTIES_FILE:-./properties-local.xml}:/usr/local/tomcat/webapps/orbeon/WEB-INF/resources/config/properties-local.xml
      - ${ORBEON_TOMCAT_CONTEXT_FILE:-./orbeon.xml}:/usr/local/tomcat/conf/Catalina/localhost/orbeon.xml
#      - ${ORBEON_LOG4J2_FILE:-./log4j2.xml}:/usr/local/tomcat/webapps/orbeon/WEB-INF/resources/config/log4j2.xml
    secrets:
      - source: license
        target: /usr/local/tomcat/webapps/orbeon/WEB-INF/resources/config/license.xml
    depends_on:
      - postgres
    networks:
      - orbeon-forms-and-postgres
  postgres:
    image: orbeon/postgres:2025.1.3.2-pe
    restart: always
    ports:
      - 127.0.0.1:${ORBEON_POSTGRES_PORT:-5432}:5432
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      POSTGRES_DB: ${ORBEON_POSTGRES_DB:-orbeon}
      # Administration user, not used by Orbeon Forms
      POSTGRES_USER: ${ORBEON_POSTGRES_ADMIN_USER:-postgres}
      POSTGRES_PASSWORD_FILE: /run/secrets/postgres_admin_password
      # User Orbeon Forms connects with, see orbeon.xml
      ORBEON_USER: ${ORBEON_POSTGRES_USER:-orbeon}
      ORBEON_PASSWORD_FILE: /run/secrets/postgres_password
      # Uncomment if flat views are enabled, so the user can create views
#      ORBEON_FLAT_VIEWS: 'true'
    secrets:
      - postgres_admin_password
      - postgres_password
    networks:
      - orbeon-forms-and-postgres
networks:
  orbeon-forms-and-postgres:
    driver: bridge
volumes:
  pgdata:
    name: ${ORBEON_POSTGRES_VOLUME:-orbeon_pgdata}
secrets:
  license:
    file: ${ORBEON_LICENSE_FILE:-~/.orbeon/license.xml}
  postgres_admin_password:
    file: ${ORBEON_POSTGRES_ADMIN_PASSWORD_FILE:-./postgres_admin_password.txt}
  postgres_password:
    file: ${ORBEON_POSTGRES_PASSWORD_FILE:-./postgres_password.txt}
```

This Docker Compose file is meant as an example and can be customized to fit your needs.

_WARNING: The current `orbeon/postgres` images use PostgreSQL 17, which stores its data in `/var/lib/postgresql/data`. Mount the volume at this exact path. If you mount it at `/var/lib/postgresql`, Docker stores the data in an anonymous volume instead, and the data is lost when the container is removed and created again, for example with `docker compose down` followed by `docker compose up`._

Outside the `docker-compose.yml` file, you will also need at least five other files:

- the license file (like in the single container case)
- two files containing the passwords of the two [PostgreSQL users](#postgresql-users)
- an Orbeon Forms properties file to specify that PostgreSQL must be used instead of SQLite
- a Tomcat context configuration file to specify the PostgreSQL data source

### PostgreSQL users

\[SINCE [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md), 2025.1.3.2, 2024.1.6.2, 2023.1.9.2\]

The example uses two PostgreSQL users:

- an administration user, `postgres` by default, which is a superuser and owns the tables;
- the user Orbeon Forms connects with, `orbeon` by default, which can only read and write the data of the Orbeon Forms tables.

The `orbeon/postgres` image creates the second user when the database is first initialized, from `ORBEON_USER` and `ORBEON_PASSWORD_FILE`. If [flat views](/form-runner/persistence/flat-view.md) are enabled, also set `ORBEON_FLAT_VIEWS` to `true`, so the user can create views.

With an existing data volume, the image doesn't create this user: Orbeon Forms keeps connecting with the user you have. To use a separate user, create it yourself with the rights above.

### PostgreSQL password files

The `postgres_admin_password.txt` and `postgres_password.txt` files contain the passwords of the administration user and of the user Orbeon Forms connects with, and nothing else. Choose strong passwords, for example with `openssl rand -base64 32`. Don't use Windows line endings (CRLF): the carriage return would become part of the password.

Make the files readable only by you (`chmod 600`) and don't commit them to version control.

The password files are only read when the database is first initialized, that is when the data volume is empty. If you already have a volume, changing a file doesn't change the password of the existing database.

### Properties file

The `properties-local.xml` properties file needs to contain at least the following:

```xml
<properties xmlns:xs="http://www.w3.org/2001/XMLSchema"
            xmlns:oxf="http://www.orbeon.com/oxf/processors">
    <property as="xs:string"  name="oxf.crypto.password"               value="CHANGE THIS PASSWORD"/>
    <property as="xs:string"  name="oxf.fr.persistence.provider.*.*.*" value="postgresql"/>
    <property as="xs:boolean" name="oxf.fr.persistence.sqlite.active"  value="false"/>
</properties>
```

Choose a strong password for the `oxf.crypto.password` property. See [Properties](https://doc.orbeon.com/configuration/properties) for more information about this property and other properties in general.

### Tomcat context configuration

The `orbeon.xml` Tomcat context configuration file needs to contain at least the following:

```xml
<Context path="/orbeon">
    <Resource
        name="jdbc/postgresql"
        driverClassName="org.postgresql.Driver"
    
        auth="Container"
        type="javax.sql.DataSource"
    
        initialSize="3"
        maxActive="10"
        maxIdle="10"
        maxWait="30000"
    
        poolPreparedStatements="true"
    
        testOnBorrow="true"
        validationQuery="select 1"
    
        username="orbeon"
        password="CHANGE THIS PASSWORD"
        url="jdbc:postgresql://postgres:5432/orbeon?useUnicode=true&amp;characterEncoding=UTF8&amp;socketTimeout=30&amp;tcpKeepAlive=true"/>
</Context>
```

Set the `password` attribute to the password you put in the `postgres_password.txt` file, which is the password of the user Orbeon Forms connects with. Don't use the administration user here. If you've changed the default PostgreSQL service name, database name, user, or port in the Docker Compose configuration, make sure to update the `url` and `username` attributes accordingly.

In particular, note that the `postgres` hostname in the `url` attribute refers to the name of the PostgreSQL service in the Docker Compose configuration.

### Environment variables

Using the example Docker Compose configuration above, you can customize the behavior of the containers by editing the configuration file directly or by using the following environment variables:

| Environment variable                  | Default value                   | Description                                                         |
|---------------------------------------|---------------------------------|---------------------------------------------------------------------|
| `ORBEON_LICENSE_FILE`                 | `~/.orbeon/license.xml`         | Path to the Orbeon Forms license file                               |
| `ORBEON_PROPERTIES_FILE`              | `./properties-local.xml`        | Path to the Orbeon Forms properties file                            |
| `ORBEON_TOMCAT_CONTEXT_FILE`          | `./orbeon.xml`                  | Path to the Tomcat context configuration file                       |
| `ORBEON_TOMCAT_PORT`                  | 8080                            | Tomcat port                                                         |
| `ORBEON_POSTGRES_PORT`                | 5432                            | PostgreSQL port                                                     |
| `ORBEON_POSTGRES_DB`                  | orbeon                          | PostgreSQL database                                                 |
| `ORBEON_POSTGRES_USER`                | orbeon                          | PostgreSQL user Orbeon Forms connects with                          |
| `ORBEON_POSTGRES_PASSWORD_FILE`       | `./postgres_password.txt`       | Path to the file containing the password of that user               |
| `ORBEON_POSTGRES_ADMIN_USER`          | postgres                        | PostgreSQL administration user                                      |
| `ORBEON_POSTGRES_ADMIN_PASSWORD_FILE` | `./postgres_admin_password.txt` | Path to the file containing the password of the administration user |
| `ORBEON_POSTGRES_VOLUME`              | orbeon_pgdata                   | Docker volume used to store the PostgreSQL data                     |

The values of those environment variables can be set in a `.env` file in the same directory as the `docker-compose.yml` file.

The example only publishes the PostgreSQL port on the loopback interface of the host, so that the database isn't reachable from other machines. Orbeon Forms connects to PostgreSQL through the Docker network and doesn't use this port. If you don't need to access the database from the host, remove the `ports` section of the `postgres` service.

The PostgreSQL passwords are passed as Docker secrets, not as environment variables: an environment variable is shown by `docker inspect` and `docker compose config`, saved by Docker on the host, and passed to commands run with `docker exec`.

With Docker Compose, a secret isn't encrypted: it's the password file itself, mounted read-only into the container. The Tomcat context configuration file (`orbeon.xml`) contains the password of the user Orbeon Forms connects with. Protect these files: restrict their permissions, keep them out of version control, and protect their backups.

This configuration is a starting point for a single host. In production, use the secrets of your orchestrator (Docker Swarm, Kubernetes), which are mounted on an in-memory file system, with a secret manager such as HashiCorp Vault, AWS Secrets Manager, or Azure Key Vault. With Kubernetes, enable encryption at rest for secrets, which is off by default.

### Running the containers using Docker Compose

To start Orbeon Forms with PostgreSQL, run the following command in the directory containing the `docker-compose.yml` file:

```bash
docker compose up
```

You can also specify the location of the Docker Compose file using the `-f` option.

## JDBC drivers and other databases

The `orbeon/orbeon-forms` image contains the JDBC drivers for SQLite and PostgreSQL. Other JDBC drivers are not included for licensing reasons. If you need to use another database, you will need to add the JDBC driver to the image.

This can be done by using the following Dockerfile, using MySQL as an example:

```dockerfile
FROM orbeon/orbeon-forms:2025.1.3.2-pe

RUN mkdir -p /tmp/orbeon
WORKDIR /tmp/orbeon

# JDBC driver for MySQL
RUN wget https://dev.mysql.com/get/Downloads/Connector-J/mysql-connector-j-9.0.0.tar.gz \
    && tar xvfz mysql-connector-j-9.0.0.tar.gz \
    && mv mysql-connector-j-9.0.0/mysql-connector-j-9.0.0.jar /usr/local/tomcat/lib/ 

# Remove SQLite database and JDBC driver (optional)
RUN rm -f /usr/local/tomcat/webapps/orbeon/WEB-INF/orbeon-demo.sqlite \
    && rm -f /usr/local/tomcat/webapps/orbeon/WEB-INF/lib/sqlite-jdbc-*.jar 

# Remove PostgreSQL JDBC driver (optional)
RUN rm -f /usr/local/tomcat/lib/postgresql-*.jar

# Cleanup
RUN rm -rf /tmp/orbeon
```

The customized image above can then be built using the following command:

```bash
docker build -f Dockerfile.mysql -t "orbeon/orbeon-forms-mysql:2025.1.3.2-pe" .
```

For further information about configuring Orbeon Forms to use a different database, see [Using a relational database](/form-runner/persistence/relational-db.md).

## Logging

By default, Orbeon Forms outputs its logs to the console. To change the logging configuration, you can mount a `log4j2.xml` file inside the container:

```bash
-v /path/to/log4j2.xml:/usr/local/tomcat/webapps/orbeon/WEB-INF/resources/config/log4j2.xml
```

See [Logging](/installation/logging.md) for more information.

## WildFly image

To use WildFly instead of Tomcat:

- use the tags suffixed with `-wildfly` (for example `2025.1.3.2-pe-wildfly`)
- mount the files in `/opt/jboss/wildfly/standalone/deployments/orbeon.war/WEB-INF` instead of `/usr/local/tomcat/webapps/orbeon/WEB-INF`
- configure data sources in WildFly's `standalone.xml` configuration file, which should be copied or mounted into the `/docker-entrypoint-wildfly.d/` directory 

```bash
docker create \
    --name orbeon-forms-with-sqlite \
    -p 8080:8080 \
    -v ~/.orbeon/license.xml:/opt/jboss/wildfly/standalone/deployments/orbeon.war/WEB-INF/resources/config/license.xml \
    orbeon/orbeon-forms:2025.1.3.2-pe-wildfly
```

### WildFly version and custom `standalone.xml`

\[SINCE [Orbeon Forms 2025.1.3](../release-notes/orbeon-forms-2025.1.3.md), [2024.1.6](../release-notes/orbeon-forms-2024.1.6.md), [2023.1.9](../release-notes/orbeon-forms-2023.1.9.md)\]

The `-wildfly` images use WildFly 42. Earlier images used WildFly 39 or older. WildFly 42 fixes a number of security vulnerabilities, but it doesn't start with a `standalone.xml` file created for an older version of WildFly.

If you provide your own `standalone.xml` file, and you created it from an older version of WildFly, you need to update it. You have two options:

- Start from the default `standalone.xml` of WildFly 42, and add your own configuration to it, for example your data sources.
- Or update your existing file:
    - Remove the line `<extension module="org.wildfly.extension.security.manager"/>`.
    - Remove the element `<subsystem xmlns="urn:jboss:domain:security-manager:1.0">`, including its content.
    - Remove the element `<policy name="jacc">`, including its content.

The PostgreSQL JDBC driver is now deployed under the name `postgresql.jar`. This name doesn't include a version, so your configuration will keep working when the driver is upgraded. If your data source refers to the driver by its previous name, update it:

```xml
<driver>postgresql.jar</driver>
```

When the container starts with a `standalone.xml` file that needs one of these changes, it writes a warning to the log.

### Transitional WildFly 39 images

If you can't update your `standalone.xml` file right away, use the tags suffixed with `-wildfly39` (for example `2025.1.3.2-pe-wildfly39`). These images use WildFly 39, and the PostgreSQL JDBC driver is deployed under its previous name, `postgresql-42.7.3.jar`. They work with your existing `standalone.xml` file, without any change.

The `-wildfly39` images are transitional. They don't include the security fixes of WildFly 42, and we will stop providing them in a future release. We recommend that you update your configuration and move to the `-wildfly` images.

See also [WildFly](wildfly.md) for more information.